# Changelog

All notable changes to the Pi Datametrics Looker Studio Connector will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-11-05

### Added
- Initial release of Pi Datametrics Looker Studio Connector
- OAuth2 authentication support (Authorization Code grant type)
- Client Credentials authentication support (for personal use)
- Dynamic configuration with account and workspace selection
- Support for four data types:
  - Bulk Search Results (SERP rankings and features)
  - Search Volume Data (monthly search volume, CPC, competition)
  - Visibility Index Site Scores (visibility metrics)
  - Returning Site URLs (ranking URLs from tracked sites)
- Automatic date format detection based on workspace tracking frequency
- Error handling and user-friendly error messages
- Comprehensive documentation and setup guides

### Features
- **Dynamic Configuration**: Automatically loads accounts, workspaces, and search engines
- **Multi-Engine Support**: Works with all Pi Datametrics search engines
- **Date Range Support**: Respects Looker Studio date ranges
- **Schema Definitions**: Properly typed fields for all data types
- **API Quota Management**: Efficient API usage with error handling
- **Flexible Authentication**: Supports both OAuth2 and Client Credentials flows

### Documentation
- README.md with comprehensive setup instructions
- DEPLOYMENT_GUIDE.md for quick deployment
- Inline code documentation
- Troubleshooting guides

### Technical Details
- Built with Google Apps Script
- Uses OAuth2 library v43 for authentication
- Implements all required Looker Studio connector functions
- Follows Google's Community Connector best practices

## [Unreleased]

### Planned Features
- Support for Rapid Workspaces
- Support for Market Intelligence data
- Bulk export capabilities
- Custom date range filters
- Search term group filtering
- Site filtering options
- SERP feature filtering
- Caching for improved performance
- Support for multiple visibility indexes
- Support for multiple sites in Returning Site URLs

### Future Enhancements
- Configuration UI improvements
- Advanced filtering options
- Custom metrics and calculations
- Data blending support
- Scheduled data refresh
- Error retry mechanisms
- Rate limiting improvements

---

## Version History

### Version Numbering
- **Major version**: Breaking changes or major new features
- **Minor version**: New features, backwards compatible
- **Patch version**: Bug fixes and minor improvements

### Support
For issues or feature requests, please check the README.md troubleshooting section or contact Pi Datametrics support.

---

[1.0.0]: https://github.com/yourusername/pi-datametrics-looker-connector/releases/tag/v1.0.0
