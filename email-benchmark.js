// Benchmark to compare React renderToString vs EJS rendering performance for email templates
const React = require('react');
const ReactDOMServer = require('react-dom/server');
const ejs = require('ejs');
const fs = require('fs');
const path = require('path');

// Create sample data that resembles email personalization contexts
function generateEmailData(count) {
  const recipients = [];
  for (let i = 0; i < count; i++) {
    recipients.push({
      id: `user-${i}`,
      firstName: `John${i}`,
      lastName: `Doe${i}`,
      email: `john.doe${i}@example.com`,
      accountType: i % 3 === 0 ? 'premium' : 'standard',
      subscriptionDate: new Date(Date.now() - Math.floor(Math.random() * 1000 * 60 * 60 * 24 * 365)).toISOString().split('T')[0],
      lastLoginDate: new Date(Date.now() - Math.floor(Math.random() * 1000 * 60 * 60 * 24 * 30)).toISOString(),
      preferences: {
        newsletter: i % 2 === 0,
        marketing: i % 4 === 0,
        productUpdates: i % 3 === 0
      },
      recentActivity: Array(3).fill().map((_, j) => ({
        type: ['login', 'purchase', 'pageView'][j % 3],
        date: new Date(Date.now() - Math.floor(Math.random() * 1000 * 60 * 60 * 24 * j)).toISOString(),
        details: `Activity details ${j}`
      }))
    });
  }
  return recipients;
}

// Data sets of different sizes
const smallData = generateEmailData(10);
const mediumData = generateEmailData(100);
const largeData = generateEmailData(1000);

// React component for a welcome email
const WelcomeEmail = ({ user }) => {
  return React.createElement(
    'div',
    { style: { fontFamily: 'Arial, sans-serif', maxWidth: '600px', margin: '0 auto' } },
    React.createElement('div', { style: { backgroundColor: '#f0f0f0', padding: '20px', textAlign: 'center' } },
      React.createElement('h1', null, `Welcome, ${user.firstName}!`)
    ),
    React.createElement('div', { style: { padding: '20px' } },
      React.createElement('p', null, `Dear ${user.firstName} ${user.lastName},`),
      React.createElement('p', null, 'Thank you for joining our platform. We\'re excited to have you on board!'),
      React.createElement('p', null, `Your account was created on ${user.subscriptionDate}.`),
      React.createElement('h2', null, 'Your Account Details'),
      React.createElement('ul', null,
        React.createElement('li', null, `Email: ${user.email}`),
        React.createElement('li', null, `Account Type: ${user.accountType.charAt(0).toUpperCase() + user.accountType.slice(1)}`),
        React.createElement('li', null, `Subscription Date: ${user.subscriptionDate}`)
      ),
      user.preferences.newsletter && 
        React.createElement('p', null, 'You are subscribed to our newsletter. You\'ll receive weekly updates.'),
      React.createElement('h2', null, 'Recent Activity'),
      React.createElement('table', { border: '1', cellPadding: '5', style: { width: '100%', borderCollapse: 'collapse' } },
        React.createElement('thead', null,
          React.createElement('tr', null,
            React.createElement('th', null, 'Type'),
            React.createElement('th', null, 'Date'),
            React.createElement('th', null, 'Details')
          )
        ),
        React.createElement('tbody', null,
          user.recentActivity.map(activity => 
            React.createElement('tr', { key: activity.date },
              React.createElement('td', null, activity.type.charAt(0).toUpperCase() + activity.type.slice(1)),
              React.createElement('td', null, new Date(activity.date).toLocaleString()),
              React.createElement('td', null, activity.details)
            )
          )
        )
      ),
      React.createElement('div', { style: { marginTop: '20px', padding: '10px', borderTop: '1px solid #ddd' } },
        React.createElement('p', null, 'If you have any questions, please contact our support team.'),
        React.createElement('p', null, 'Best regards,'),
        React.createElement('p', null, 'The Team')
      )
    ),
    React.createElement('div', { style: { backgroundColor: '#333', color: '#fff', padding: '10px', textAlign: 'center' } },
      React.createElement('p', null, '© 2025 Your Company. All rights reserved.'),
      React.createElement('p', null, 
        React.createElement('a', { href: '#', style: { color: '#fff', marginRight: '10px' } }, 'Unsubscribe'),
        React.createElement('a', { href: '#', style: { color: '#fff', marginRight: '10px' } }, 'Privacy Policy'),
        React.createElement('a', { href: '#', style: { color: '#fff' } }, 'Terms of Service')
      )
    )
  );
};

// Equivalent EJS template
const ejsTemplate = `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background-color: #f0f0f0; padding: 20px; text-align: center;">
    <h1>Welcome, <%= user.firstName %>!</h1>
  </div>
  <div style="padding: 20px;">
    <p>Dear <%= user.firstName %> <%= user.lastName %>,</p>
    <p>Thank you for joining our platform. We're excited to have you on board!</p>
    <p>Your account was created on <%= user.subscriptionDate %>.</p>
    
    <h2>Your Account Details</h2>
    <ul>
      <li>Email: <%= user.email %></li>
      <li>Account Type: <%= user.accountType.charAt(0).toUpperCase() + user.accountType.slice(1) %></li>
      <li>Subscription Date: <%= user.subscriptionDate %></li>
    </ul>
    
    <% if (user.preferences.newsletter) { %>
      <p>You are subscribed to our newsletter. You'll receive weekly updates.</p>
    <% } %>
    
    <h2>Recent Activity</h2>
    <table border="1" cellpadding="5" style="width: 100%; border-collapse: collapse;">
      <thead>
        <tr>
          <th>Type</th>
          <th>Date</th>
          <th>Details</th>
        </tr>
      </thead>
      <tbody>
        <% user.recentActivity.forEach(function(activity) { %>
          <tr>
            <td><%= activity.type.charAt(0).toUpperCase() + activity.type.slice(1) %></td>
            <td><%= new Date(activity.date).toLocaleString() %></td>
            <td><%= activity.details %></td>
          </tr>
        <% }); %>
      </tbody>
    </table>
    
    <div style="margin-top: 20px; padding: 10px; border-top: 1px solid #ddd;">
      <p>If you have any questions, please contact our support team.</p>
      <p>Best regards,</p>
      <p>The Team</p>
    </div>
  </div>
  <div style="background-color: #333; color: #fff; padding: 10px; text-align: center;">
    <p>© 2025 Your Company. All rights reserved.</p>
    <p>
      <a href="#" style="color: #fff; margin-right: 10px;">Unsubscribe</a>
      <a href="#" style="color: #fff; margin-right: 10px;">Privacy Policy</a>
      <a href="#" style="color: #fff;">Terms of Service</a>
    </p>
  </div>
</div>
`;

// Save EJS template to file
fs.writeFileSync(path.join(__dirname, 'email-template.ejs'), ejsTemplate);

// Function to run a benchmark
function runBenchmark(name, fn, iterations = 100) {
  console.log(`\nRunning benchmark for ${name}...`);
  
  const times = [];
  
  // Warm-up
  for (let i = 0; i < 5; i++) {
    fn();
  }
  
  // Actual timing
  for (let i = 0; i < iterations; i++) {
    const start = process.hrtime.bigint();
    fn();
    const end = process.hrtime.bigint();
    times.push(Number(end - start) / 1_000_000); // Convert to ms
  }
  
  // Calculate statistics
  times.sort((a, b) => a - b);
  const mean = times.reduce((sum, time) => sum + time, 0) / times.length;
  const median = times[Math.floor(times.length / 2)];
  const min = times[0];
  const max = times[times.length - 1];
  const p95 = times[Math.floor(times.length * 0.95)];
  
  console.log(`Mean:   ${mean.toFixed(3)} ms`);
  console.log(`Median: ${median.toFixed(3)} ms`);
  console.log(`Min:    ${min.toFixed(3)} ms`);
  console.log(`Max:    ${max.toFixed(3)} ms`);
  console.log(`P95:    ${p95.toFixed(3)} ms`);
  
  return { mean, median, min, max, p95 };
}

// Test batch rendering of multiple emails (common email sending scenario)
function runBatchBenchmark(name, renderer, data, batchSize = 10) {
  console.log(`\nRunning batch benchmark for ${name} (${batchSize} emails per batch)...`);
  
  const times = [];
  const iterations = 20;
  
  // Warm-up
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < batchSize; j++) {
      const idx = (i * batchSize + j) % data.length;
      renderer(data[idx]);
    }
  }
  
  // Actual timing
  for (let i = 0; i < iterations; i++) {
    const start = process.hrtime.bigint();
    
    for (let j = 0; j < batchSize; j++) {
      const idx = (i * batchSize + j) % data.length;
      renderer(data[idx]);
    }
    
    const end = process.hrtime.bigint();
    times.push(Number(end - start) / 1_000_000); // Convert to ms
  }
  
  // Calculate statistics
  times.sort((a, b) => a - b);
  const mean = times.reduce((sum, time) => sum + time, 0) / times.length;
  const median = times[Math.floor(times.length / 2)];
  const min = times[0];
  const max = times[times.length - 1];
  const p95 = times[Math.floor(times.length * 0.95)];
  
  console.log(`Mean:   ${mean.toFixed(3)} ms for ${batchSize} emails (${(mean/batchSize).toFixed(3)} ms per email)`);
  console.log(`Median: ${median.toFixed(3)} ms for ${batchSize} emails (${(median/batchSize).toFixed(3)} ms per email)`);
  console.log(`Min:    ${min.toFixed(3)} ms for ${batchSize} emails (${(min/batchSize).toFixed(3)} ms per email)`);
  console.log(`Max:    ${max.toFixed(3)} ms for ${batchSize} emails (${(max/batchSize).toFixed(3)} ms per email)`);
  console.log(`P95:    ${p95.toFixed(3)} ms for ${batchSize} emails (${(p95/batchSize).toFixed(3)} ms per email)`);
  
  return { mean, median, min, max, p95, perEmail: median/batchSize };
}

// Benchmark functions
function benchmarkReactString(user) {
  return ReactDOMServer.renderToString(React.createElement(WelcomeEmail, { user }));
}

function benchmarkEJSString(user) {
  return ejs.render(ejsTemplate, { user });
}

function benchmarkEJSFile(user) {
  return ejs.renderFile(path.join(__dirname, 'email-template.ejs'), { user });
}

// Run benchmarks for different data sizes
console.log('=== BENCHMARKING REACT VS EJS FOR EMAIL RENDERING ===');

// Individual email rendering benchmarks
console.log('\n=== INDIVIDUAL EMAIL RENDERING ===');
console.log('\nSmall dataset sampling:');
const reactSingleResults = runBenchmark('React renderToString (single email)', () => benchmarkReactString(smallData[0]));
const ejsStringSingleResults = runBenchmark('EJS render string (single email)', () => benchmarkEJSString(smallData[0]));
const ejsFileSingleResults = runBenchmark('EJS renderFile (single email)', () => benchmarkEJSFile(smallData[0]));

// Batch email rendering benchmarks
console.log('\n=== BATCH EMAIL RENDERING (10 emails) ===');
const batchSize = 10;

console.log('\nUsing sample from small dataset:');
const reactBatchSmallResults = runBatchBenchmark('React renderToString', benchmarkReactString, smallData, batchSize);
const ejsStringBatchSmallResults = runBatchBenchmark('EJS render string', benchmarkEJSString, smallData, batchSize);
const ejsFileBatchSmallResults = runBatchBenchmark('EJS renderFile', benchmarkEJSFile, smallData, batchSize);

console.log('\nUsing sample from medium dataset:');
const reactBatchMediumResults = runBatchBenchmark('React renderToString', benchmarkReactString, mediumData, batchSize);
const ejsStringBatchMediumResults = runBatchBenchmark('EJS render string', benchmarkEJSString, mediumData, batchSize);
const ejsFileBatchMediumResults = runBatchBenchmark('EJS renderFile', benchmarkEJSFile, mediumData, batchSize);

// Larger batch for production-like scenario
console.log('\n=== PRODUCTION SIMULATION (100 emails) ===');
const largeBatchSize = 100;
console.log('\nUsing sample from large dataset:');
const reactBatchLargeResults = runBatchBenchmark('React renderToString', benchmarkReactString, largeData, largeBatchSize);
const ejsStringBatchLargeResults = runBatchBenchmark('EJS render string', benchmarkEJSString, largeData, largeBatchSize);
const ejsFileBatchLargeResults = runBatchBenchmark('EJS renderFile', benchmarkEJSFile, largeData, largeBatchSize);

// Summary
console.log('\n=== SUMMARY ===');
console.log('Individual email rendering (median time):');
console.log(`React: ${reactSingleResults.median.toFixed(3)} ms, EJS string: ${ejsStringSingleResults.median.toFixed(3)} ms, EJS file: ${ejsFileSingleResults.median.toFixed(3)} ms`);
console.log(`React vs EJS string ratio: ${(reactSingleResults.median / ejsStringSingleResults.median).toFixed(2)}x`);

console.log('\nBatch rendering (10 emails) per email (median time):');
console.log(`React: ${reactBatchSmallResults.perEmail.toFixed(3)} ms, EJS string: ${ejsStringBatchSmallResults.perEmail.toFixed(3)} ms, EJS file: ${ejsFileBatchSmallResults.perEmail.toFixed(3)} ms`);
console.log(`React vs EJS string ratio: ${(reactBatchSmallResults.perEmail / ejsStringBatchSmallResults.perEmail).toFixed(2)}x`);

console.log('\nProduction simulation (100 emails) per email (median time):');
console.log(`React: ${reactBatchLargeResults.perEmail.toFixed(3)} ms, EJS string: ${ejsStringBatchLargeResults.perEmail.toFixed(3)} ms, EJS file: ${ejsFileBatchLargeResults.perEmail.toFixed(3)} ms`);
console.log(`React vs EJS string ratio: ${(reactBatchLargeResults.perEmail / ejsStringBatchLargeResults.perEmail).toFixed(2)}x`);

// Memory usage report
const memoryUsage = process.memoryUsage();
console.log('\n=== MEMORY USAGE ===');
console.log(`RSS: ${Math.round(memoryUsage.rss / 1024 / 1024)} MB`);
console.log(`Heap Total: ${Math.round(memoryUsage.heapTotal / 1024 / 1024)} MB`);
console.log(`Heap Used: ${Math.round(memoryUsage.heapUsed / 1024 / 1024)} MB`);

// Output sample rendered emails for visual inspection
console.log('\n=== SAMPLE OUTPUT COMPARISON ===');
console.log('Writing sample outputs to disk for visual inspection...');

const reactOutput = benchmarkReactString(smallData[0]);
const ejsOutput = benchmarkEJSString(smallData[0]);

fs.writeFileSync(path.join(__dirname, 'react-sample.html'), reactOutput);
fs.writeFileSync(path.join(__dirname, 'ejs-sample.html'), ejsOutput);

console.log('Sample outputs written to react-sample.html and ejs-sample.html');
console.log('Benchmark complete!');