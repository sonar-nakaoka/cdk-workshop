// 初めてcdkを使用するアカウント・リージョンでデプロイする場合は cdk bootstrap コマンドを実行(初回のみ)
// cdk deploy コマンドでデプロイ

import { Duration, Stack, StackProps } from 'aws-cdk-lib/core';
import * as ec2 from 'aws-cdk-lib/aws-ec2'; // EC2モジュールをインポート
import { CfnOutput } from 'aws-cdk-lib';
import { Construct } from 'constructs';

// import { readFileSync } from 'fs';

export class CdkWorkshopStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    const vpc = new ec2.Vpc(this, "BlogVpc", {
      ipAddresses: ec2.IpAddresses.cidr('10.0.0.0/16'),
      maxAzs: 2, // 利用するAZの最大数(デフォルトは3だが、スタック作成の際にデプロイするAWSアカウントとリージョンを明記しない(=環境非依存スタック)と2になるらしい)
    });

    // キーペアを作成(作ったはいいけど取得の方法がわからんのでコメントアウト)
    // const keyPair = new ec2.KeyPair(this, 'KeyPair', {
    //   keyPairName: 'cdk-workshop',
    //   type: ec2.KeyPairType.ED25519,
    //   format: ec2.KeyPairFormat.PEM,
    // });

    const userData = ec2.UserData.forLinux();
    userData.addCommands(
      'yum -y update',
      'yum -y install php httpd mysql',

      'PHP_VERSION=`php -v | head -n 1 | awk \'{print $2}\' | awk -F "." \'{print $1}\'`',
      'while [  ${PHP_VERSION} -ne 7 ]',
      'do',
      'amazon-linux-extras install php7.4 -y',
      'PHP_VERSION=`php -v | head -n 1 | awk \'{print $2}\' | awk -F "." \'{print $1}\'`',
      'done',

      'yum -y install php-mbstring php-xml',

      'wget http://ja.wordpress.org/latest-ja.tar.gz -P /tmp/',
      'tar zxvf /tmp/latest-ja.tar.gz -C /tmp',
      'cp -r /tmp/wordpress/* /var/www/html/',
      'chown apache:apache -R /var/www/html',

      'systemctl enable httpd.service',
      'systemctl start httpd.service'
    ); // addUserDataだとユーザーデータ登録上手くいかなかったのでこっちで

    // VPC内にEC2インスタンスを作成
    const webServer1 = new ec2.Instance(this, 'WordpressServer1', {
      vpc,
      instanceType: ec2.InstanceType.of(ec2.InstanceClass.T3, ec2.InstanceSize.SMALL),
      machineImage: new ec2.AmazonLinuxImage({
        generation: ec2.AmazonLinuxGeneration.AMAZON_LINUX_2
      }),
      vpcSubnets: { subnetType: ec2.SubnetType.PUBLIC },
      userData: userData,
    });

    // const script = readFileSync("./lib/resources/user-data.sh", "utf8");
    // webServer1.addUserData(script); // dockerで言うところのentrypoint.sh的なやつを追加(インスタンス作成時に実行される)

    webServer1.connections.allowFromAnyIpv4(ec2.Port.tcp(80)); // HTTPで80番ポートを許可
    // webServer1.connections.allowFromAnyIpv4(ec2.Port.tcp(22)); // SSHで22番ポートを許可

    // よくわからんけどターミナルにパブリックip出力してくれる
    new CfnOutput(this, "WordpressServer1PublicIPaddress", {
      value: `http://${webServer1.instancePublicIp}`,
    });
  }
}
