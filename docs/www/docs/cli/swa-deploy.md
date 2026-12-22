---
sidebar_position: 6
title: "swa deploy"
---

## Synopsis

```bash
swa deploy [configName|outputLocation] [options]
```

## Description

This command is used to deploy the current project to Azure Static Web Apps. Here are some common use cases:

1. Deploy a front-end app without an API
2. Deploy a front-end app with an API
3. Deploy a Blazor app

### Deployment token

The SWA CLI supports deploying using a deployment token. This is usually useful when deploying from a CI/CD environment. You can get a deployment token either from:

- The [Azure portal](https://portal.azure.com/): **Home → Static Web App → Your Instance → Overview → Manage deployment token**

- If you are using the [Azure CLI](https://aka.ms/azcli), you can get the deployment token of your project using the following command:

```bash
az staticwebapp secrets list --name <application-name> --query "properties.apiKey"
```

- If you are using the Azure Static Web Apps CLI, you can use the following command:

```bash
swa deploy --print-token
```

You can then use that value with the `--deployment-token <token>` or you can create an environment variable called `SWA_CLI_DEPLOYMENT_TOKEN` and set it to the deployment token.

:::danger IMPORTANT
Don't store the deployment token in a public repository. It should be kept secret!
:::

### Deploy a front-end app without an API

You can deploy a front-end application (without an API) to Azure Static Web Apps by running the following steps:

1. If your front-end application requires a build step, run [`swa build`](./swa-build) or refer to your application build instructions.

**Option 1:** If your `swa-cli.config.json` specifies the build folder as the `outputLocation`, run the deploy command from the project folder:

```bash
swa deploy
```

> Note: the "build" folder must contain the static content of your app to be deployed!
>
> Run the command from outside the build folder. The deploy client cannot package the app when the current working directory is the same as, or inside, the folder being deployed.

**Option 2:** You can also deploy a specific folder:

1. If your front-end application requires a build step, run [`swa build`](./swa-build) or refer to your application build instructions.

2. Deploy your app:

```bash
swa deploy ./my-dist
```

### Deploy a front-end app with an API

To deploy both the front-end app and an API to Azure Static Web Apps, use the following steps:

1. If your front-end application requires a build step, run [`swa build`](./swa-build) or refer to your application build instructions.

2. Use the flags `--api-language` and `--api-version` to specify the language and the runtime version of the backend api.

```json
swa deploy ./my-dist --api-location ./api --api-language "node" --api-version "22"
```

Alternatively you can [configure](https://docs.microsoft.com/en-us/azure/static-web-apps/configuration#platform) the `apiRuntime` in the `staticwebapp.config.json` file

```json
{
  "platform": {
    "apiRuntime": "node:22"
  }
}
```

:::info Note
If your project doesn't have any `staticwebapp.config.json` file, add one under your `outputLocation` folder.
:::

1. Deploy your app:

```bash
swa deploy ./my-dist --api-location ./api
```

#### Opt in to .NET 10 isolated

For a .NET 10 isolated Functions API, explicitly select the language and version:

```bash
swa deploy ./my-dist --api-location ./api --api-language dotnetisolated --api-version 10.0
```

The corresponding runtime setting in `staticwebapp.config.json` is:

```json
{
  "platform": {
    "apiRuntime": "dotnet-isolated:10.0"
  }
}
```

The default .NET isolated version remains `8.0`. .NET 10 is not supported for the in-process `dotnet` runtime.
CLI runtime selection does not establish runtime availability in Azure Static Web Apps; verify support for your target environment before deploying.

### Deploy a Blazor app

To deploy a Blazor app with (optional) an API to Azure Static Web Apps, use the following steps:

1. Build your Blazor app in Release mode:

```bash
dotnet publish -c Release -o bin/publish
```

2. From the root of your project, run the deploy command:

```bash
swa deploy ./bin/publish/wwwroot --api-location ./Api
```

### Deploy using the `swa-cli.config.json`

:::info Note
The path for `outputLocation` must be relative to the `appLocation`.
:::

If you are using a [`swa-cli.config.json`](./swa-config) configuration file in your project and have a single configuration entry, for example:

```json
{
  "configurations": {
    "my-app": {
      "appLocation": "./",
      "apiLocation": "api",
      "outputLocation": "frontend",
      "start": {
        "outputLocation": "frontend"
      },
      "deploy": {
        "outputLocation": "frontend"
      }
    }
  }
}
```

Then you can deploy your application by running the following steps:

1. If your front-end application requires a build step, run [`swa build`](./swa-build) or refer to your application build instructions.

2. Deploy your app:

```bash
swa deploy
```

If you have multiple configuration entries, you can provide the entry ID to specify which one to use:

```bash
swa deploy my-otherapp
```

## Options

Here are the options you can use with `swa deploy`:

- `-a, --app-location <path>`: the folder containing the source code of the front-end application (default: "`.`")
- `-i, --api-location <path>`: the folder containing the source code of the API application
- `-O, --output-location <path>`: the folder containing the built source of the front-end application. The path is relative to `--app-location` (default: "`.`")
- `--api-language <apiLanguage>`: the runtime language of the function (default: "`node`")
- `--api-version <apiVersion>`: the version of the function runtime language (default: "`16`")
- `-w, --swa-config-location <swaConfigLocation>`: the directory where the staticwebapp.config.json file is located
- `-d, --deployment-token <secret>`: the secret token used to authenticate with the Static Web Apps
- `-dr, --dry-run`: simulate a deploy process without actually running it (default: `false`)
- `-pt, --print-token`: print the deployment token (default: `false`)
- `--env [environment]`: the type of deployment environment where to deploy the project (default: "`preview`")
- `-S, --subscription-id <subscriptionId>`: Azure subscription ID used by this project (default: `process.env.AZURE_SUBSCRIPTION_ID`)
- `-R, --resource-group <resourceGroup>`: Azure resource group used by this project
- `-T, --tenant-id <tenantId>`: Azure tenant ID (default: `process.env.AZURE_TENANT_ID`)
- `-C, --client-id <clientId>`: Azure client ID
- `-CS, --client-secret <clientSecret>`: Azure client secret
- `-n, --app-name <appName>`: Azure Static Web App application name
- `-CC, --clear-credentials`: clear persisted credentials before login (default: `false`)
- `-u, --use-keychain`: enable using the operating system native keychain for persistent credentials (default: `true`)
- `-nu, --no-use-keychain`: disable using the operating system native keychain
- `-h, --help`: display help for command

## Usage

Deploy using a deployment token

```bash
swa deploy ./dist/ --api-location ./api/ --deployment-token <token>
```

Deploy using a deployment token from the environment variables

```bash
SWA_CLI_DEPLOYMENT_TOKEN=123 swa deploy ./dist/ --api-location ./api/
```

Deploy using `swa-cli.config.json` file

```bash
swa deploy
swa deploy myconfig
```

Print the deployment token

```bash
swa deploy --print-token
```

Provide function language and version

```bash
swa deploy ./my-dist --api-location ./api --api-language "node" --api-version "22"
```

Deploy to a specific environment

```bash
swa deploy --env production
```

## See Also

- [swa](./swa)
- [swa login](./swa-login)
- [Environment Variables](./env-vars)
