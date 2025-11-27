const axios = require('axios'); // for making http requests from github api
const chalk = require('chalk'); // for styling terminal string output

const username = process.argv[2]; // to grab the username from cmd line ->>1 node 2 /path/to/script 3 username
if (!username) {
  console.error(chalk.red("Error: Please provide a GitHub username."));
  console.log(chalk.gray("Usage: github-activity <username>"));
  process.exit(1);
}
const url = `https://api.github.com/users/${username}/events`;

async function fetchActivity() {
  try {
    // 2. Fetch data from GitHub API
    // GitHub requires a User-Agent header, or they might block the request
    const response = await axios.get(url, {
      headers: { 'User-Agent': 'node.js-cli-tool' }
    });

    const events = response.data;

    if (events.length === 0) {
      console.log(chalk.yellow("No recent activity found for this user."));
      return;
    }

    console.log(chalk.bgBlue.white.bold(` Recent Activity for: ${username} `));
    console.log(""); // Empty line for spacing

    // 3. Process and display the last 5 events
    events.slice(0, 5).forEach(event => {
      let action = '';
      
      switch (event.type) {
        case 'PushEvent':
          const count = event.payload.commits ? event.payload.commits.length : 0;
          action = `Pushed ${chalk.bold(count)} commit(s) to ${chalk.cyan(event.repo.name)}`;
          break;
        case 'IssuesEvent':
          action = `${capitalize(event.payload.action)} an issue in ${chalk.cyan(event.repo.name)}`;
          break;
        case 'WatchEvent':
          action = `Starred ${chalk.cyan(event.repo.name)}`;
          break;
        case 'ForkEvent':
          action = `Forked ${chalk.cyan(event.repo.name)}`;
          break;
        case 'CreateEvent':
          action = `Created ${event.payload.ref_type} in ${chalk.cyan(event.repo.name)}`;
          break;
        case 'PullRequestEvent':
            action = `${capitalize(event.payload.action)} a PR in ${chalk.cyan(event.repo.name)}`;
            break;
        default:
          action = `${event.type} in ${chalk.cyan(event.repo.name)}`;
      }

      console.log(`${chalk.green('✔')} ${action}`);
    });

  } catch (error) {
    if (error.response && error.response.status === 404) {
      console.error(chalk.red("Error: User not found. Please check the username."));
    } else {
      console.error(chalk.red("Error fetching data:"), error.message);
    }
  }
}

// Helper function to capitalize first letter
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Run the main function
fetchActivity();