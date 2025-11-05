# Quick Deployment Guide

This guide will help you quickly deploy the Pi Datametrics Looker Studio Connector.

## Prerequisites Checklist

- [ ] Pi Datametrics account with API access
- [ ] Google account
- [ ] Pi Datametrics Client ID and Client Secret

## Step-by-Step Deployment

### 1. Get Pi Datametrics Credentials (5 minutes)

1. Visit: https://app.pi-datametrics.com/api-admin/credentials
2. For personal use:
   - Copy your **Client ID**
   - Click "Generate New Client Secret" and save it
3. For multi-user apps:
   - Click "Add" in "My Applications"
   - You'll add redirect URI in step 4

### 2. Create Apps Script Project (2 minutes)

1. Go to: https://script.google.com
2. Click **New Project**
3. Name it: "Pi Datametrics Connector"
4. Go to **Project Settings** (gear icon)
5. Save your **Script ID** for later

### 3. Add the Code (5 minutes)

1. Delete default `Code.gs` content
2. Copy-paste code from repository:
   - `Code.gs` → Main editor
   - Create new script: `Auth.gs`
   - Create new script: `ApiHelper.gs`
3. Enable manifest file:
   - **Project Settings** → Check "Show appsscript.json"
   - Replace `appsscript.json` content

### 4. Add OAuth2 Library (2 minutes)

1. Click **Libraries** (+) in editor
2. Enter Script ID: `1B7FSrk5Zi6L1rSxxTDgDEUsPzlukDsi4KGuTMorsTQHhGBzBkMun4iDF`
3. Select **OAuth2** library
4. Choose latest version
5. Click **Add**

### 5. Configure Credentials (2 minutes)

1. **Project Settings** → **Script Properties**
2. Click **Add script property**
3. Add two properties:
   ```
   Property: CLIENT_ID
   Value: [Your Pi Datametrics Client ID]

   Property: CLIENT_SECRET
   Value: [Your Pi Datametrics Client Secret]
   ```

### 6. Update Redirect URI (if using OAuth)

If you created an application in Pi Datametrics:

1. Note your Script ID from **Project Settings**
2. Go back to Pi Datametrics: https://app.pi-datametrics.com/api-admin/credentials
3. Edit your application
4. Set redirect URI to:
   ```
   https://script.google.com/macros/d/YOUR_SCRIPT_ID/usercallback
   ```
   Replace `YOUR_SCRIPT_ID` with your actual Script ID

### 7. Deploy (3 minutes)

1. Click **Deploy** → **New deployment**
2. Click gear icon → Select **Looker Studio Connector**
3. Add description: "Pi Datametrics Connector v1.0"
4. Click **Deploy**
5. Click **Authorize access** if prompted
6. Save the **Deployment ID**

### 8. Get Connector URL

Your connector URL is:
```
https://datastudio.google.com/datasources/create?connectorId=YOUR_DEPLOYMENT_ID
```

Replace `YOUR_DEPLOYMENT_ID` with the ID from step 7.

### 9. Test the Connector (5 minutes)

1. Open the connector URL in a browser
2. Click **Authorize**
3. Grant permissions
4. Select:
   - Your Pi Datametrics account
   - A workspace
   - Data type: "Bulk Search Results"
   - A search engine
5. Click **Connect**

If you see the data source configuration screen, success! 🎉

## Quick Troubleshooting

### "User is not authenticated"
- Check CLIENT_ID and CLIENT_SECRET in Script Properties
- Verify credentials are correct in Pi Datametrics

### "Account dropdown is empty"
- Check execution logs: **Executions** in Apps Script
- Verify your Pi Datametrics account has API access
- Test your credentials manually at: https://app.pi-datametrics.com/api/accounts

### "Deploy button is grayed out"
- Make sure all three script files are saved
- Check for syntax errors (red X marks in editor)
- Try refreshing the Apps Script page

### Can't find Script ID
- **Project Settings** (gear icon) → Look for "Script ID" field

## Testing API Access Manually

To verify your API credentials work, add this test function to `Code.gs`:

```javascript
function testApiAccess() {
  var accounts = getAccounts();
  Logger.log('Accounts: ' + JSON.stringify(accounts));
}
```

1. Save the file
2. Select `testApiAccess` from the dropdown
3. Click **Run**
4. Click **View Logs** (Ctrl+Enter or Cmd+Enter)
5. You should see your accounts listed

## Common Setup Mistakes

1. **Forgot to add OAuth2 library** → Connector won't authenticate
2. **Wrong Client Secret** → Copy the full secret, no spaces
3. **Script Properties in wrong place** → Must be in Script Properties, not user properties
4. **Didn't save files** → Always save (Ctrl+S) before deploying

## Next Steps

After successful deployment:

1. Create a Looker Studio report
2. Add visualizations
3. Share with your team
4. Set up automatic data refresh

## Need Help?

- Check the full README.md for detailed documentation
- Review Apps Script execution logs for errors
- Test API credentials manually
- Contact Pi Datametrics support for API issues

## Deployment Checklist

Before considering deployment complete:

- [ ] All code files added to Apps Script
- [ ] OAuth2 library added
- [ ] CLIENT_ID and CLIENT_SECRET in Script Properties
- [ ] Redirect URI updated (if using OAuth)
- [ ] Successfully deployed as Looker Studio Connector
- [ ] Connector URL works and loads
- [ ] Authorization flow completes
- [ ] Can select account and workspace
- [ ] Data source connects successfully
- [ ] Test report created with data

---

**Estimated Total Time**: 20-25 minutes

**Difficulty**: Intermediate (requires familiarity with Google Apps Script)

**Support**: See README.md for detailed troubleshooting
