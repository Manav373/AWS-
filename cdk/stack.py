from constructs import Construct
from aws_cdk import (
    Stack,
    Duration,
    RemovalPolicy,
    CfnOutput,
    aws_dynamodb as dynamodb,
    aws_cognito as cognito,
    aws_secretsmanager as secretsmanager,
    aws_budgets as budgets,
)


class ClinicFrontDeskStack(Stack):
    def __init__(self, scope: Construct, construct_id: str, **kwargs) -> None:
        super().__init__(scope, construct_id, **kwargs)

        # ========================================
        # DynamoDB Tables
        # ========================================

        # Patients Table
        self.patients_table = dynamodb.Table(
            self, "PatientsTable",
            partition_key=dynamodb.Attribute(
                name="patientId",
                type=dynamodb.AttributeType.STRING
            ),
            billing_mode=dynamodb.BillingMode.PAY_PER_REQUEST,
            removal_policy=RemovalPolicy.DESTROY,
            table_name="ClinicPatients"
        )

        # Doctors Table
        self.doctors_table = dynamodb.Table(
            self, "DoctorsTable",
            partition_key=dynamodb.Attribute(
                name="doctorId",
                type=dynamodb.AttributeType.STRING
            ),
            billing_mode=dynamodb.BillingMode.PAY_PER_REQUEST,
            removal_policy=RemovalPolicy.DESTROY,
            table_name="ClinicDoctors"
        )

        # Slots Table (partition: doctorId, sort: startTime)
        self.slots_table = dynamodb.Table(
            self, "SlotsTable",
            partition_key=dynamodb.Attribute(
                name="doctorId",
                type=dynamodb.AttributeType.STRING
            ),
            sort_key=dynamodb.Attribute(
                name="startTime",
                type=dynamodb.AttributeType.STRING
            ),
            billing_mode=dynamodb.BillingMode.PAY_PER_REQUEST,
            removal_policy=RemovalPolicy.DESTROY,
            table_name="ClinicSlots"
        )

        # Appointments Table (partition: patientId, sort: appointmentId)
        self.appointments_table = dynamodb.Table(
            self, "AppointmentsTable",
            partition_key=dynamodb.Attribute(
                name="patientId",
                type=dynamodb.AttributeType.STRING
            ),
            sort_key=dynamodb.Attribute(
                name="appointmentId",
                type=dynamodb.AttributeType.STRING
            ),
            billing_mode=dynamodb.BillingMode.PAY_PER_REQUEST,
            removal_policy=RemovalPolicy.DESTROY,
            table_name="ClinicAppointments",
            time_to_live_attribute="ttl"  # Optional for future use
        )

        # PendingActions Table with TTL (10 minutes)
        self.pending_actions_table = dynamodb.Table(
            self, "PendingActionsTable",
            partition_key=dynamodb.Attribute(
                name="actionId",
                type=dynamodb.AttributeType.STRING
            ),
            billing_mode=dynamodb.BillingMode.PAY_PER_REQUEST,
            removal_policy=RemovalPolicy.DESTROY,
            table_name="ClinicPendingActions",
            time_to_live_attribute="expiresAt"
        )

        # Conversations Table with TTL (24 hours)
        self.conversations_table = dynamodb.Table(
            self, "ConversationsTable",
            partition_key=dynamodb.Attribute(
                name="sessionId",
                type=dynamodb.AttributeType.STRING
            ),
            sort_key=dynamodb.Attribute(
                name="timestamp",
                type=dynamodb.AttributeType.STRING
            ),
            billing_mode=dynamodb.BillingMode.PAY_PER_REQUEST,
            removal_policy=RemovalPolicy.DESTROY,
            table_name="ClinicConversations",
            time_to_live_attribute="expiresAt"
        )

        # Escalations Table
        self.escalations_table = dynamodb.Table(
            self, "EscalationsTable",
            partition_key=dynamodb.Attribute(
                name="escalationId",
                type=dynamodb.AttributeType.STRING
            ),
            billing_mode=dynamodb.BillingMode.PAY_PER_REQUEST,
            removal_policy=RemovalPolicy.DESTROY,
            table_name="ClinicEscalations"
        )

        # Notifications Table (for simulated reminders)
        self.notifications_table = dynamodb.Table(
            self, "NotificationsTable",
            partition_key=dynamodb.Attribute(
                name="appointmentId",
                type=dynamodb.AttributeType.STRING
            ),
            sort_key=dynamodb.Attribute(
                name="type",
                type=dynamodb.AttributeType.STRING
            ),
            billing_mode=dynamodb.BillingMode.PAY_PER_REQUEST,
            removal_policy=RemovalPolicy.DESTROY,
            table_name="ClinicNotifications"
        )

        # ========================================
        # Cognito User Pool
        # ========================================

        self.user_pool = cognito.UserPool(
            self, "ClinicUserPool",
            user_pool_name="ClinicFrontDeskUsers",
            self_sign_up_enabled=False,  # Only admin can create users
            sign_in_aliases=cognito.SignInAliases(username=True, email=True),
            auto_verify=cognito.AutoVerifiedAttrs(email=True),
            standard_attributes=cognito.StandardAttributes(
                email=cognito.StandardAttribute(required=True, mutable=True),
                given_name=cognito.StandardAttribute(required=True, mutable=True),
                family_name=cognito.StandardAttribute(required=True, mutable=True)
            ),
            password_policy=cognito.PasswordPolicy(
                min_length=8,
                require_lowercase=True,
                require_uppercase=True,
                require_digits=True,
                require_symbols=False
            ),
            removal_policy=RemovalPolicy.DESTROY
        )

        # Create Patient Group
        self.patient_group = cognito.CfnUserPoolGroup(
            self, "PatientGroup",
            user_pool_id=self.user_pool.user_pool_id,
            group_name="patient",
            description="Patient users who can book appointments"
        )

        # Create Staff Group
        self.staff_group = cognito.CfnUserPoolGroup(
            self, "StaffGroup",
            user_pool_id=self.user_pool.user_pool_id,
            group_name="staff",
            description="Staff users who can view all appointments and escalations"
        )

        # User Pool Client for frontend
        self.user_pool_client = cognito.UserPoolClient(
            self, "ClinicUserPoolClient",
            user_pool=self.user_pool,
            user_pool_client_name="ClinicFrontendClient",
            auth_flows=cognito.AuthFlow(
                user_password=True,
                user_srp=True
            ),
            generate_secret=False,  # Public client (web app)
            prevent_user_existence_errors=True
        )

        # ========================================
        # Secrets Manager for Demo Passwords
        # ========================================

        self.demo_passwords_secret = secretsmanager.Secret(
            self, "DemoPasswordsSecret",
            secret_name="clinic-demo-passwords",
            description="Demo passwords for seeded users (prototype only)",
            removal_policy=RemovalPolicy.DESTROY,
            generate_secret_string=secretsmanager.SecretStringGenerator(
                secret_string_template='{}',
                generate_string_key='placeholder',
                password_length=16
            )
        )

        # ========================================
        # AWS Budgets Alert
        # ========================================

        # Note: Email must be verified in AWS Budgets for alerts to work
        budgets.CfnBudget(
            self, "CostBudget",
            budget=budgets.CfnBudget.BudgetDataProperty(
                budget_type="COST",
                time_unit="MONTHLY",
                budget_limit=budgets.CfnBudget.SpendProperty(
                    amount=20.0,
                    unit="USD"
                ),
                budget_name="ClinicFrontDeskBudget"
            ),
            notifications_with_subscribers=[
                budgets.CfnBudget.NotificationWithSubscribersProperty(
                    notification=budgets.CfnBudget.NotificationProperty(
                        comparison_operator="GREATER_THAN",
                        notification_type="FORECASTED",
                        threshold=80,
                        threshold_type="PERCENTAGE"
                    ),
                    subscribers=[
                        budgets.CfnBudget.SubscriberProperty(
                            subscription_type="EMAIL",
                            address="manav373@example.com"  # Update with your real email to receive alerts
                        )
                    ]
                )
            ]
        )

        # ========================================
        # Outputs
        # ========================================

        CfnOutput(self, "UserPoolId",
                  value=self.user_pool.user_pool_id,
                  description="Cognito User Pool ID")

        CfnOutput(self, "UserPoolClientId",
                  value=self.user_pool_client.user_pool_client_id,
                  description="Cognito User Pool Client ID")

        CfnOutput(self, "PatientsTableName",
                  value=self.patients_table.table_name,
                  description="Patients DynamoDB Table Name")

        CfnOutput(self, "DoctorsTableName",
                  value=self.doctors_table.table_name,
                  description="Doctors DynamoDB Table Name")

        CfnOutput(self, "SlotsTableName",
                  value=self.slots_table.table_name,
                  description="Slots DynamoDB Table Name")

        CfnOutput(self, "AppointmentsTableName",
                  value=self.appointments_table.table_name,
                  description="Appointments DynamoDB Table Name")

        CfnOutput(self, "PendingActionsTableName",
                  value=self.pending_actions_table.table_name,
                  description="Pending Actions DynamoDB Table Name")

        CfnOutput(self, "ConversationsTableName",
                  value=self.conversations_table.table_name,
                  description="Conversations DynamoDB Table Name")

        CfnOutput(self, "EscalationsTableName",
                  value=self.escalations_table.table_name,
                  description="Escalations DynamoDB Table Name")

        CfnOutput(self, "NotificationsTableName",
                  value=self.notifications_table.table_name,
                  description="Notifications DynamoDB Table Name")

        CfnOutput(self, "DemoPasswordsSecretArn",
                  value=self.demo_passwords_secret.secret_arn,
                  description="Secrets Manager ARN for demo passwords")

        CfnOutput(self, "Region",
                  value=self.region,
                  description="AWS Region")
