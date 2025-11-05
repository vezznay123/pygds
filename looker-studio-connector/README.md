# Pi Datametrics Looker Studio Connector

A Google Looker Studio (formerly Data Studio) community connector for Pi Datametrics API, enabling you to visualize and report on your SEO data directly in Looker Studio.

## Features

This connector provides access to the following Pi Datametrics data types:

- **Bulk Search Results**: SERP rankings, positions, and features for all tracked keywords
- **Search Volume Data**: Monthly search volume, CPC, and competition metrics
- **Visibility Index Site Scores**: Track visibility metrics over time
- **Returning Site URLs**: See which URLs from your site are ranking for tracked keywords

## Prerequisites

Before setting up the connector, you'll need:

1. A Pi Datametrics account with API access
2. A Google account
3. Access to Google Apps Script

## Setup Instructions

### Step 1: Get Pi Datametrics API Credentials

1. Log in to your Pi Datametrics account
2. Navigate to **API Access** page: https://app.pi-datametrics.com/api-admin/credentials
3. Choose your authentication method:

#### Option A: Authorization Code Grant (Recommended for shared/multi-user connectors)
   - Click "Add" in the "My Applications" section
   - Provide:
     - Application name (e.g., "Looker Studio Connector")
     - Homepage URL
     - Description
     - Redirect URI: `https://script.google.com/macros/d/{SCRIPT_ID}/usercallback`
       - You'll get the SCRIPT_ID after creating the Apps Script project (Step 2)
   - Save your **Client ID** and **Client Secret**

#### Option B: Client Credentials Grant (Simple, for personal use)
   - Go to "API credentials" section
   - Note your **Client ID**
   - Generate a new **Client Secret** if needed
   - Save both credentials securely

### Step 2: Create Google Apps Script Project

1. Go to [Google Apps Script](https://script.google.com)
2. Click **New Project**
3. Name your project (e.g., "Pi Datametrics Connector")
4. Note the **Script ID**:
   - Click on **Project Settings** (gear icon)
   - Copy the **Script ID**
   - If using OAuth (Authorization Code), update your Pi Datametrics app redirect URI with this ID

### Step 3: Add the Connector Code

1. In your Apps Script project, delete the default `Code.gs` content
2. Create the following files and copy the code from this repository:

   **File: Code.gs**
   - Copy the contents of `Code.gs`

   **File: Auth.gs**
   - Click the **+** next to Files
   - Select **Script**
   - Name it `Auth`
   - Copy the contents of `Auth.gs`

   **File: ApiHelper.gs**
   - Create another script file named `ApiHelper`
   - Copy the contents of `ApiHelper.gs`

   **File: appsscript.json**
   - Click on **Project Settings** (gear icon)
   - Check **Show "appsscript.json" manifest file in editor**
   - Go back to Editor
   - Click on `appsscript.json`
   - Copy the contents of `appsscript.json`

### Step 4: Add OAuth2 Library

The OAuth2 library is already included in the `appsscript.json` manifest, but verify it's added:

1. In the Apps Script editor, click on **Libraries** (+)
2. Enter the Script ID: `1B7FSrk5Zi6L1rSxxTDgDEUsPzlukDsi4KGuTMorsTQHhGBzBkMun4iDF`
3. Select **OAuth2** library
4. Choose the latest version
5. Click **Add**

### Step 5: Configure Script Properties

1. In Apps Script, go to **Project Settings** (gear icon)
2. Scroll to **Script Properties**
3. Click **Add script property**
4. Add the following properties:
   - **Property**: `CLIENT_ID`, **Value**: Your Pi Datametrics Client ID
   - **Property**: `CLIENT_SECRET`, **Value**: Your Pi Datametrics Client Secret

### Step 6: Deploy the Connector

1. Click **Deploy** > **New deployment**
2. Click the gear icon next to "Select type"
3. Select **Looker Studio Connector**
4. Fill in the deployment details:
   - **Description**: Pi Datametrics Connector v1.0
5. Click **Deploy**
6. Copy the **Deployment ID** - you'll need this to use the connector

### Step 7: Get Deployment Link

After deployment, you'll receive a link like:
```
https://datastudio.google.com/datasources/create?connectorId=YOUR_DEPLOYMENT_ID
```

You can also construct it manually:
```
https://datastudio.google.com/datasources/create?connectorId={YOUR_DEPLOYMENT_ID}
```

## Using the Connector

### 1. Create a Data Source

1. Open the deployment link in your browser
2. Click **Authorize** to connect
3. Follow the OAuth flow to grant access to your Pi Datametrics account
4. Configure the connector:
   - **Account**: Select your Pi Datametrics account
   - **Workspace**: Choose a workspace
   - **Data Type**: Select the type of data you want to retrieve
   - **Search Engine**: Choose a search engine
5. Click **Connect**

### 2. Available Data Types

#### Bulk Search Results
Returns search rankings and SERP features for all tracked keywords:
- Search Term
- URL
- SERP Feature (classicLink, images, videos, etc.)
- Title
- Position
- Date
- Tracked status

#### Search Volume Data
Returns monthly search volume and metrics:
- Search Term
- Search Volume
- CPC (Cost Per Click)
- Competition
- Currency
- Status
- Period

#### Visibility Index Site Scores
Returns visibility metrics:
- Site ID
- Visibility score
- Movement
- Volatility
- Date

#### Returning Site URLs
Returns URLs from your site that are ranking:
- URL
- Search Term
- Position
- SERP Feature
- Title
- Date

### 3. Create Reports

1. After connecting the data source, click **Create Report**
2. Add charts, tables, and visualizations
3. Configure date ranges
4. Share with your team

## Data Freshness

- Data is fetched in real-time when you refresh your report
- Historical data availability depends on your Pi Datametrics tracking history
- Date ranges are based on your workspace tracking frequency (daily, weekly, or monthly)

## Troubleshooting

### Authentication Issues

**Problem**: "User is not authenticated" error

**Solution**:
- Make sure you've set up the CLIENT_ID and CLIENT_SECRET in Script Properties
- Try resetting the authorization: Reconnect the data source in Looker Studio
- Verify your Pi Datametrics account has API access enabled

### No Data Returned

**Problem**: Data source connects but shows no data

**Solution**:
- Verify the workspace has tracked data for the selected date range
- Check that the workspace is not paused in Pi Datametrics
- Ensure the search engine is configured in the workspace
- Try a more recent date range

### Quota Exceeded

**Problem**: "Insufficient quota" error

**Solution**:
- Check your API quota at: https://app.pi-datametrics.com/api-admin/quota
- Pi Datametrics allocates 500,000 API units per account monthly
- Each query costs 5 units plus 1 unit per row of data
- Reduce date ranges or filter data to use fewer API units

### Configuration Options Not Loading

**Problem**: Account or workspace dropdowns are empty

**Solution**:
- Check that you're properly authenticated
- Verify your Pi Datametrics account is active
- Check the Apps Script execution logs for error messages:
  - In Apps Script, go to **Executions** to see logs

## API Rate Limits

- Pi Datametrics uses a quota-based system
- Default allocation: 500,000 units/month
- Cost per query: 5 units + 1 unit per data row
- Monitor your quota in the Pi Datametrics app

## Updating the Connector

To update the connector with new features:

1. Make changes to the code in Apps Script
2. Click **Deploy** > **Manage deployments**
3. Click the edit icon (pencil) on your deployment
4. Select a new version
5. Click **Deploy**
6. Existing data sources will automatically use the new version

## Advanced Configuration

### Using Client Credentials Flow

If you prefer to use the simpler Client Credentials authentication (for personal use only):

1. Set CLIENT_ID and CLIENT_SECRET in Script Properties as described above
2. The connector will automatically fall back to client credentials if OAuth fails
3. This method grants access only to your own Pi Datametrics data

### Custom Date Formatting

The connector automatically detects your workspace tracking frequency (daily, weekly, monthly) and formats dates accordingly:
- **Daily**: YYYY-MM-DD
- **Weekly**: YYYY-Www (e.g., 2023-W15)
- **Monthly**: YYYY-MM

### Filtering Data

You can add filters in Looker Studio to limit data:
- Filter by specific search terms
- Filter by position ranges (e.g., positions 1-10)
- Filter by SERP features
- Filter by sites

## Support

For issues related to:
- **Connector functionality**: Check the troubleshooting section or review Apps Script execution logs
- **Pi Datametrics API**: Contact Pi Datametrics support at https://www.pi-datametrics.com/support
- **Looker Studio**: Check Google's [Looker Studio documentation](https://support.google.com/looker-studio)

## Contributing

To contribute improvements to this connector:

1. Fork the repository
2. Make your changes
3. Test thoroughly with your Pi Datametrics account
4. Submit a pull request with a clear description of changes

## License

This connector is provided as-is for use with Pi Datametrics API. Please ensure you comply with Pi Datametrics' API terms of service.

## Version History

### v1.0.0
- Initial release
- Support for Bulk Search Results
- Support for Search Volume Data
- Support for Visibility Index
- Support for Returning Site URLs
- OAuth2 and Client Credentials authentication
- Dynamic configuration based on account structure

## Additional Resources

- [Pi Datametrics API Documentation](https://www.pi-datametrics.com)
- [Google Looker Studio Documentation](https://support.google.com/looker-studio)
- [Apps Script Documentation](https://developers.google.com/apps-script)
- [Community Connector Guide](https://developers.google.com/looker-studio/connector)
