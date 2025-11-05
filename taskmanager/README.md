# Student Task Manager

A simple, clean task management web application built for students to organize their tasks efficiently.

## Features

### Core Functionality
- ✅ **Add Tasks**: Create new tasks with titles (validation included)
- ✅ **View Tasks**: Display all tasks with title, status, and creation date
- ✅ **Mark Complete**: Mark tasks as completed with one click
- ✅ **Filter Tasks**: Filter by All, Pending, or Completed status
- ✅ **Duplicate Prevention**: Prevents adding tasks with identical titles
- ✅ **Responsive Design**: Works on desktop and mobile devices

### Technical Features
- 🚀 **REST API**: Full backend with GET, POST, and PATCH endpoints
- 💾 **JSON Storage**: Lightweight file-based storage
- 🧪 **Unit Tests**: Comprehensive test coverage
- 🎨 **Modern UI**: Clean, intuitive interface
- ⚡ **Real-time Updates**: Instant UI updates after actions

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)

### Installation & Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Server**
   ```bash
   npm start
   ```

3. **Open the Application**
   - Visit: `http://localhost:3000`
   - The app will automatically create the data storage file

### Development Mode
For development with auto-restart:
```bash
npm run dev
```

### Running Tests
```bash
npm test
```

## API Endpoints

### GET /tasks
Returns all tasks.

**Response:**
```json
[
  {
    "id": "1699123456789",
    "title": "Complete assignment",
    "status": "pending",
    "createdAt": "2024-11-05T10:30:00.000Z"
  }
]
```

### POST /tasks
Creates a new task.

**Request Body:**
```json
{
  "title": "New task title"
}
```

**Response:** Returns the created task object.

**Validation:**
- Title is required (cannot be empty or whitespace)
- Duplicate titles are not allowed

### PATCH /tasks/:id
Marks a task as completed.

**Response:** Returns the updated task object.

## Project Structure

```
taskmanager/
├── server.js              # Express server and API routes
├── package.json           # Dependencies and scripts
├── public/                # Frontend files
│   ├── index.html         # Main HTML page
│   ├── styles.css         # CSS styling
│   └── app.js            # JavaScript frontend logic
├── tests/                 # Unit tests
│   └── app.test.js       # API and logic tests
└── data/                  # Auto-created data storage
    └── tasks.json        # JSON file storing tasks
```

## Key Design Decisions

### Simple & Lightweight
- **No Database**: Uses JSON file storage for simplicity
- **Minimal Dependencies**: Only essential packages (Express, CORS)
- **Single Page App**: All functionality on one page

### User Experience
- **Instant Feedback**: Real-time UI updates
- **Error Handling**: Clear error messages for validation
- **Empty States**: Helpful messages when no tasks match filters
- **Responsive**: Mobile-friendly design

### Code Quality
- **Modular Structure**: Separated concerns (server, frontend, tests)
- **Error Handling**: Comprehensive error handling throughout
- **Input Validation**: Both frontend and backend validation
- **Clean Code**: Well-commented, readable code

## Edge Cases Handled

1. **Empty Title**: Cannot submit tasks without titles
2. **Duplicate Titles**: Prevents duplicate task names
3. **No Tasks**: Shows helpful empty state messages
4. **API Errors**: Graceful error handling with user feedback
5. **Filter States**: Appropriate messages for each filter state
6. **Mobile Responsiveness**: Works well on small screens

## Future Enhancements

Potential improvements for future versions:
- Task editing and deletion
- Due dates and reminders
- Task categories/tags
- Search functionality
- Database integration (SQLite/PostgreSQL)
- User authentication
- Task priorities

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm test`
5. Submit a pull request

## License

MIT License - feel free to use this project for learning and development!
