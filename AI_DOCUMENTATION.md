**1. What did you ask the AI to help you with, and why did you choose to use AI for that specific task?**

For this project, I used AI when I was working through the backend setup for the event-planning API, especially the database seed file and route setup. I understood the general goal of the project, but I was getting stuck on small syntax issues that were stopping the server from running, such as SQL typos, route errors, and how to properly serve the frontend from the backend.

Prompt:

“I’m building an Express/Postgres event planner API. My seed file is throwing a syntax error near REFERENCES. Can you help me figure out what part of my code is wrong without rewriting the whole file?”

I chose to use AI here because the issue was not that I did not understand the whole assignment, but that I
needed help spotting specific mistakes. Since backend errors can be really exact, one misspelled SQL keyword
or wrong placeholder can break the whole file. AI was useful because it could look at the error message and point me to the exact part of the file that needed attention.

**2. How did you evaluate whether the AI's output was correct or useful before using it?**

I evaluated the AI’s output by comparing it directly to the error messages in my terminal and then testing the fixes myself. For example, when my seed file gave an error near REFERENCES, I checked the line in my SQL and realized I had misspelled REFERENCES. After fixing that, I ran npm run seed. When a new error appeared near $, I checked the RSVP insert query and saw that I wrote 1$ instead of $1. That made sense because PostgreSQL placeholders always start with the dollar sign first. I also verified the output by running the server and testing routes in the browser and terminal. When I saw { "error": "Route not found." } at localhost:8080, I learned that the backend API was running, but the frontend was not being served yet. After adjusting the static file setup, I restarted the server and checked whether localhost:8080/api/events returned event data.

**3. How did what the AI produced differ from what you ultimately used, and what does that tell you about your own understanding of the problem?**

The AI gave me guidance and example fixes, but I still had to apply them to my own file structure and debug based on my actual errors. For example, the original suggestion used:

```javascript
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});
```

But when I ran my server, my Express/router version threw an error because it did not accept "\*" as a route path. I had to adjust it to:

```javascript
app.use((req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});
```

That showed me that even when AI gives a normal-looking solution, I still need to test it in my own environment. It also helped me understand Express order better: middleware comes first, then API routes, then the frontend fallback, then the error handler. I did not just copy blindly; I had to understand where each part belonged and why it was failing.

**4. What did you learn from using AI in this way?**

I learned that AI is most helpful when I use it to explain errors and help me narrow down where the problem is, instead of treating it like a replacement for understanding the code. This project helped me understand how the backend pieces connect: the seed file creates the database, the models run SQL queries, the controllers handle requests and responses, and index.js connects the routes together. I also learned that small details matter a lot in backend development. A typo like REFRENCES, DELTE, or 1$ can stop the whole database from seeding. Using AI helped me slow down, read error messages more carefully, and test each fix step by step.

```

```
