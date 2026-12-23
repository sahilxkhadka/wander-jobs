// How people say it when they don't use the textbook word. The language model compares every line of a CV with these.
const S = (s: string) =>
  s
    .trim()
    .split("\n")
    .map((x) => x.trim())
export const LIKE: Record<string, string[]> = {
  code: S(`Wrote software in a programming language
    Developed and shipped features in a large code base
    Made a small game and released it for people to play
    Wrote a program that does the calculations
    Fixed bugs and rewrote old code so it runs faster`),
  python: S(`Wrote Python scripts and programs
    Used Python to clean files and draw charts`),
  web: S(`Built and maintained websites with HTML and CSS
    Made a website for a small local business
    Set up an online shop for a store
    Kept the company website up to date and working on phones`),
  react: S(`Built interactive web applications with React
    Developed the front end of a product
    Turned designs into working screens in the browser`),
  api: S(`Designed and built APIs and back end services
    Wrote server code that talks to a database
    Built the part of the product that runs on the server
    Made the service handle more requests without slowing down`),
  mobile: S(`Built mobile apps for Android and iPhone
    Made a phone app that thousands of people downloaded
    Published an app for phones and tablets`),
  git: S(`Reviewed code and managed versions with Git
    Reviewed other developers' changes before they were merged`),
  test: S(`Wrote test cases and found bugs before release
    Checked that software works as expected
    Tried to break the product before users saw it
    Checked every release by hand and reported what was wrong
    Reported problems clearly so developers could repeat them`),
  autotest: S(`Automated the test suite so checks run on every change
    Wrote scripts that click through the site and check the result
    Built a framework for automatic tests`),
  arch: S(`Designed the architecture of a large system that handles many users
    Decided how the parts of the system work together
    Split one big application into smaller services
    Chose the technology and set the technical direction for the team`),
  integrate: S(`Connected different systems so data flows between them
    Integrated third party services through their APIs
    Made two programs exchange orders and customers automatically
    Linked the shop system with the accounting system`),
  sql: S(`Wrote queries to pull answers out of a database
    Pulled numbers from the database for other teams
    Looked up records in the database to answer questions`),
  excel: S(`Built spreadsheets to track and work out numbers
    Kept track of stock and orders in a spreadsheet
    Made a workbook with formulas that the whole team uses`),
  viz: S(`Made charts and dashboards that show how the business is doing
    Presented reports with key figures to managers
    Drew graphs for the monthly meeting so everyone could see the trend
    Prepared weekly sales reports for management
    Turned numbers into pictures people understand`),
  stats: S(`Used statistics to test ideas and predict what happens next
    Analysed survey data for significant differences
    Compared two groups to see if the difference was real
    Predicted next year's demand from past figures
    Worked out how sure we can be about a result`),
  ml: S(`Trained machine learning models to make predictions
    Built a model that predicts which customers will leave
    Trained a program to recognise things from examples
    Taught a computer to sort pictures or messages by itself`),
  llm: S(`Built an application on top of a large language model
    Created an AI assistant or chatbot
    Made an assistant that answers questions from company documents
    Connected an AI model to our own data`),
  mlops: S(`Put machine learning models into production and watched how they perform
    Kept AI models running and retrained them when results got worse`),
  pipe: S(`Built pipelines that move and clean data every day
    Moved data from many sources into one place
    Collected files from many places every night and loaded them into one system
    Set up a daily job that fetches, cleans and stores data`),
  spark: S(`Processed terabytes of data across many machines
    Worked with billions of records on a cluster`),
  model: S(`Designed the tables of a data warehouse for reporting
    Organised company data so that analysts can find and trust it
    Planned how the data should be structured and stored`),
  dba: S(`Looked after databases, backups and performance
    Tuned slow queries and planned for recovery
    Made sure no data gets lost when a server fails
    Installed, upgraded and backed up the company databases`),
  dq: S(`Checked records for mistakes and kept data accurate
    Removed duplicate entries from the customer list
    Entered data carefully and corrected errors
    Kept files and records complete and in order`),
  maths: S(`Solved hard problems with mathematics
    Built mathematical models
    Used equations to find the best solution
    Won prizes in maths competitions`),
  sci: S(`Designed experiments and wrote up the results
    Published research in a journal
    Worked in a laboratory and recorded measurements
    Read many studies and summed up what they show`),
  linux: S(`Ran Linux servers from the command line
    Installed and configured servers`),
  office: S(`Managed servers, user accounts and laptops for an office
    Set up computers and email accounts for new employees
    Looked after the computers of the whole company`),
  net: S(`Set up and looked after networks, routers and firewalls
    Laid cables and set up wireless internet in a building
    Kept the office network and internet connection running
    Connected branch offices to the head office network`),
  cloud: S(`Moved systems to the cloud and ran them there
    Moved servers from our own building to Amazon or Microsoft
    Kept our cloud costs low`),
  iac: S(`Described servers in code so they can be rebuilt at any time
    Made setting up a new server a matter of one command`),
  ctr: S(`Packed applications into containers and ran them on Kubernetes
    Ran our services in Docker`),
  cicd: S(`Automated how code is built, tested and released
    Made releases faster, from once a month to every day
    Set up the system that puts new versions live`),
  watch: S(`Kept systems running and got called when they broke
    Got the site back up after it went down at night
    Watched servers and reacted to alarms
    Kept the service available around the clock`),
  script: S(`Wrote scripts that replaced hours of manual work
    Automated a task people used to do by hand
    Let the computer do the copying and saved hours every week
    Replaced a manual report with one that makes itself
    Saved the team time by automating a boring weekly job`),
  rpa: S(`Built bots that fill in forms and move files between office programs
    Automated office paperwork with software robots`),
  fix: S(`Helped colleagues with computer, printer and login problems
    Repaired computers and laptops
    Reset passwords and helped staff with technical problems
    Solved technical problems for customers over the phone`),
  itsm: S(`Ran IT services to an agreed standard
    Made sure support requests were solved on time`),
  secure: S(`Protected systems and data from attackers
    Kept outsiders out of company accounts and systems
    Fixed security holes in our software
    Made sure only the right people can see private data`),
  detect: S(`Watched for attacks and looked into suspicious alerts
    Investigated a break-in to our computer systems
    Noticed strange logins and tracked down where they came from`),
  pentest: S(`Tested systems by attacking them with permission
    Broke into test systems to show how a hacker would do it`),
  risk: S(`Checked that the organisation follows laws and rules
    Assessed risks and wrote policies
    Made sure we followed the law when handling private records
    Inspected safety rules and reported problems
    Prepared the company for an official inspection`),
  embed: S(`Wrote firmware for small electronic devices
    Programmed a small controller board that runs a machine`),
  elec: S(`Designed and tested electronic circuits
    Repaired electronic equipment and replaced broken parts
    Installed and repaired electrical wiring`),
  iot: S(`Connected sensors and machines to the internet
    Placed sensors that send temperature readings to a phone
    Read meters and machines from a distance`),
  robo: S(`Programmed robots to move and work on their own
    Built a robot car that finds its own way
    Won a robot competition`),
  ctrl: S(`Designed machines and the systems that control them
    Kept factory machines running and adjusted them
    Designed mechanical parts on the computer`),
  vision: S(`Built software that recognises things in pictures and video
    Counted people or cars from camera images`),
  research: S(`Interviewed people to learn what they need
    Watched people use a product and noted where they got stuck
    Asked customers what annoys them and what they wish for
    Sat with people at work to understand how they do it`),
  ui: S(`Designed the screens of an app and tested them
    Sketched every page before it was built
    Made the product easier to use`),
  visual: S(`Designed logos, posters and brand materials
    Made flyers, menus and signs for shops
    Created pictures and layouts for magazines and social media`),
  motion: S(`Edited video and made animations
    Filmed and cut short films with music and titles`),
  access: S(`Made products usable for people with disabilities`),
  product: S(`Decided what the product should do next and why
    Owned a product roadmap and launched features
    Chose which features to build first after talking with customers
    Took an idea from a sketch to something people pay for`),
  metrics: S(`Looked at how people use a product or campaign and improved it
    Tried two versions of a page and kept the one that worked better
    Grew the number of visitors and sign-ups
    Ran online ads and measured what they brought in`),
  write: S(`Wrote guides, articles or reports that people actually read
    Wrote the instructions customers follow
    Wrote letters, speeches and press releases
    Edited texts written by others`),
  agile: S(`Worked in short sprints with a team
    Met every morning with the team and planned the next two weeks`),
  plan: S(`Planned a project and delivered it on time
    Coordinated people, budgets and deadlines
    Organised an event for hundreds of people
    Kept a building project on schedule and within the agreed cost
    Planned staff shifts and daily work`),
  lead: S(`Led a team and helped people grow
    Managed staff, shifts and performance
    Looked after a group of employees and helped them get promoted
    Was responsible for the work of ten people
    Hired and trained the first employees`),
  stake: S(`Listened to what a business needs and turned it into a plan
    Presented findings to managers and clients
    Turned wishes from the finance department into a clear list for developers
    Kept clients informed and happy during a project
    Brought people with different interests to one agreement`),
  change: S(`Changed how an organisation works and brought people along
    Moved a paper process to a digital one
    Introduced a new system and helped everyone get used to it
    Found a better way of working and saved the company money`),
  teach: S(`Taught classes and explained difficult things simply
    Trained new staff
    Explained lessons to groups of children or teenagers
    Showed new colleagues how everything works
    Helped students prepare for their exams`),
  serve: S(`Helped customers with questions and complaints in person and by phone
    Welcomed guests and took care of their wishes
    Answered phone calls from customers all day
    Calmed down angry customers and found a solution
    Cared for patients and spoke with their families`),
  money: S(`Kept the books, prepared accounts and planned budgets
    Closed the accounts at the end of each month
    Sent out bills and followed up late payments
    Worked out costs and prices`),
  pay: S(`Built or ran systems that move money
    Worked with payments, loans and bank customers
    Opened accounts and approved loans at a bank`),
  chain: S(`Wrote smart contracts and blockchain applications`),
  vendor: S(`Chose suppliers and negotiated contracts
    Bought materials and got better prices from suppliers`),
  strat: S(`Set the direction for a company or department
    Made the case for a big investment
    Started and ran my own business
    Set yearly goals with the owners of the company`),
  erp: S(`Set up and used business software such as SAP or Salesforce
    Entered orders and customers in the company system`),
  aiuse: S(`Used AI tools to work faster
    Uses ChatGPT every day for writing and coding
    Showed colleagues how to use AI in their work`),
  aicheck: S(`Checked the output of AI for mistakes and unfair results
    Labelled pictures and texts to train AI`),
}
