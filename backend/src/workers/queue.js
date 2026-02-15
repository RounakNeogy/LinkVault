const queue = [];
let processing = false;

export function enqueue(job) {
  queue.push(job);
  processQueue();
}

async function processQueue() {
  if (processing) return;
  processing = true;
  while (queue.length > 0) {
    const job = queue.shift();
    try {
      await job.handler(job.payload);
    } catch (err) {
      console.error("Job failed", job.type, err);
    }
  }
  processing = false;
}
