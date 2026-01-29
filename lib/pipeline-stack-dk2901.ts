import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import { CodePipeline, CodePipelineSource, ShellStep } from "aws-cdk-lib/pipelines";
import { AppStage } from "./app-stage-dk2901";
import * as secretsmanager from "aws-cdk-lib/aws-secretsmanager";

export class PipelineStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const githubToken = secretsmanager.Secret.fromSecretNameV2(
        this,
        "GitHubToken",
        "github-token"
    );

    const pipeline = new CodePipeline(this, "Pipeline", {
      pipelineName: "MultiEnvPipeline",
      synth: new ShellStep("Synth", {
        input: CodePipelineSource.gitHub(
          "dishakamra/cdk-multienv-pipeline",
          "main", {
            authentication: githubToken.secretValue
          }
        ),
        commands: ["npm ci", "npm run build", "npx cdk synth"],
      }),
    });

    pipeline.addStage(
      new AppStage(this, "Dev", {
        stageName: "dev",
        env: { account: process.env.CDK_DEV_ACCT, region: "us-east-2" },
      })
    );

    pipeline.addStage(
      new AppStage(this, "Stage", {
        stageName: "stage",
        env: { account: process.env.CDK_STAGE_ACCT, region: "eu-west-1" },
      })
    );

    pipeline.addStage(
      new AppStage(this, "Prod", {
        stageName: "prod",
        env: { account: process.env.CDK_PROD_ACCT, region: "eu-west-1" },
      })
    );
  }
}
