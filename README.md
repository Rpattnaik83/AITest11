# TaskFlow — Simple Task Manager

A lightweight, responsive task manager built with plain HTML, CSS and JavaScript. It is designed to deploy directly to GitHub and Vercel with **all files in the repository root** (no source subdirectories).

## Features
- Create, edit and delete tasks
- Set a due date, priority and status
- Mark tasks complete or reopen them
- Filter by All, Active, In progress and Completed
- Search task titles and descriptions
- Sort by newest, due date or priority
- Summary counts and overdue indicators
- Browser localStorage persistence
- Responsive layout for desktop and mobile

## Run locally
Open `index.html` in a browser. No build step or dependencies are required.

## Deploy with GitHub and Vercel
1. Extract this ZIP file.
2. Create a new GitHub repository.
3. Upload **all files inside this folder** to the repository root. Do not upload the enclosing folder as a nested directory.
4. In Vercel, choose **Add New → Project** and import the GitHub repository.
5. Leave the Framework Preset as **Other**. No build command is needed; set the Output Directory to `.` (or leave the default if Vercel detects the static site).
6. Deploy.

Every push to the connected GitHub branch will trigger a Vercel deployment.

## Important data note
This starter version stores tasks in the browser's localStorage. Tasks are private to that browser/device and are not synced between devices or users. Clearing browser site data will remove them. For multi-device sync, accounts or shared team task lists, connect a database and authentication provider (for example, Supabase).
