require("dotenv").config();
const mongoose = require("mongoose");
const Job = require("./model/jobModel");
const jobs = require("./data/jobs");

(async () => {
  await mongoose.connect(process.env.DB_URL);
  await Job.deleteMany({});

  const docs = jobs.map(({ id, postedDays, ...rest }) => ({
    ...rest,
    postedAt: new Date(Date.now() - postedDays * 86400000),
  }));

  await Job.insertMany(docs);
  console.log(`Seeded ${docs.length} jobs`);
  process.exit(0);
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});