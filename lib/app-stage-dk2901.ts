import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import { DemoStack } from "./demo-stack-dk2901";

export interface AppStageProps extends cdk.StageProps {
  stageName: string;
}

export class AppStage extends cdk.Stage {
  constructor(scope: Construct, id: string, props: AppStageProps) {
    super(scope, id, props);

    new DemoStack(this, `${props.stageName}-DemoStack`);
  }
}
