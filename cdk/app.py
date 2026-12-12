#!/usr/bin/env python3
import aws_cdk as cdk
from stack import ClinicFrontDeskStack

app = cdk.App()
ClinicFrontDeskStack(app, "ClinicFrontDeskStack",
    env=cdk.Environment(region="us-east-1"),
    description="Clinic Front-Desk Agent Infrastructure"
)

app.synth()
