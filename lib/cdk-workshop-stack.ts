// 初めてcdkを使用するアカウント・リージョンでデプロイする場合は cdk bootstrap コマンドを実行(初回のみ)
// cdk deploy コマンドでデプロイ

import { Duration, Stack, StackProps } from 'aws-cdk-lib/core';
import * as ec2 from 'aws-cdk-lib/aws-ec2'; // EC2モジュールをインポート
import { Construct } from 'constructs';

export class CdkWorkshopStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    const vpc = new ec2.Vpc(this, "BlogVpc", {
      ipAddresses: ec2.IpAddresses.cidr('10.0.0.0/16'),
      maxAzs: 2, // 利用するAZの最大数(デフォルトは3だが、スタック作成の際にデプロイするAWSアカウントとリージョンを明記しないと2になるらしい)
    });
  }
}
