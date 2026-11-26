# 🏰 Mystical Manor — Authentication & Guilds

### Web Applications | Assignment 4

**Developed by Anastassiya Larionova**

---

## 🔮 About the Project

Mystical Manor is a fantasy RPG web application based on my original Kotlin console game, which I have been gradually developing throughout my Web Applications course.

In this assignment, I extended my previous project, **Mystical Manor: The Cursed Painting**, by introducing user authentication, personal profiles, character ownership, guilds, protected routes, and additional REST API functionality.

My goal was to preserve the original gameplay while transforming the application into a multi-user web application with authentication, authorization, and persistent data storage.

![Mystical Manor Main Page](screens/mainpage.png)

---

## ✨ What I Implemented

For this assignment, I implemented:

- User registration and login.
- JWT-based authentication.
- Password hashing using BCrypt.
- Personal user profiles.
- Username and password updates.
- Protected frontend and backend routes.
- Personal character management with CRUD operations.
- Guild creation and membership management.
- One-to-one, one-to-many, and many-to-many database relationships.
- Automatic database seeding with at least 10 initial records per table.
- API validation, error handling, and loading states.
- Separate frontend, backend, and database Docker services.
- An extended Postman Collection for API testing.

I also preserved the existing room exploration, inventory system, painting discovery, and **The Cursed Painting** mini-game.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Kotlin | Backend programming language |
| Ktor | REST API framework |
| PostgreSQL | Relational database |
| JDBC | Database access |
| JWT | User authentication |
| BCrypt | Password hashing |
| HTML5 | Frontend structure |
| CSS3 | Interface design |
| JavaScript | Frontend logic and API communication |
| Nginx | Frontend server and reverse proxy |
| Docker | Application containerization |
| Docker Compose | Multi-container orchestration |
| Postman | REST API testing |

I continued using Kotlin, Ktor, and PostgreSQL from my previous assignments to maintain consistency across the project.

---

## 📸 Application Features

### 1. Registration and Authentication

Users can create personal accounts and log in using their credentials. Registration includes input validation and password requirements.

Passwords are hashed before being stored in PostgreSQL.

| Registration | Registration Rules |
|---|---|
| ![Registration](screens/create_account.png) | ![Registration Rules](screens/create_account_rules.png) |

| Create New Account | Login |
|---|---|
| ![New Account](screens/create_new_account.png) | ![Login](screens/login.png) |

### 2. Personal Profile

Each authenticated user has access to a personal profile.

Users can view their account information, update their username, and change their password.

![Personal Account](screens/account2.png)

| Account Update | Username Update |
|---|---|
| ![Update Account](screens/update_account.png) | ![Update Username](screens/update_name.png) |

### 3. Character Management

Authenticated users can create and manage their own RPG characters.

Each character belongs to a specific user, and the backend verifies character ownership before allowing protected operations.

| My Characters | Create Character |
|---|---|
| ![My Characters](screens/my_characters.png) | ![Create Character](screens/create_new_characters.png) |

| Rename Character | Updated Character |
|---|---|
| ![Rename Player](screens/rename_player.png) | ![Updated Player](screens/renamed_player_with%20roles.png) |

### 4. Protected Gameplay

The original Mystical Manor gameplay remains available to authenticated users.

Players can:

- Explore the magical manor.
- Discover paintings and collect items.
- Manage their characters and inventory.
- Play The Cursed Painting mini-game.
- Earn gold and experience.
- Participate in magical guilds.

Game progress is stored in PostgreSQL.

---

## 🔐 JWT Authentication

I implemented JSON Web Token authentication to protect user-specific functionality.

The authentication process works as follows:

1. The user submits their username and password.
2. The backend verifies the credentials using BCrypt.
3. The backend generates a signed JWT access token.
4. The frontend stores the token in sessionStorage.
5. The token is included in subsequent protected API requests.
6. The backend validates the token and checks user permissions.
7. Unauthorized requests are rejected.

Protected requests use the following HTTP header:

```http
Authorization: Bearer <access_token>
```

The JWT contains user identification and expiration information. Passwords are never included in the token.

### Authentication and Authorization

Authentication identifies the current user, while authorization determines which resources the user is allowed to access or modify.

The backend checks resource ownership to prevent users from modifying other users' characters and personal data.

### Protected API Example

A request to a protected endpoint without a valid JWT returns `401 Unauthorized`.

![Unauthorized API Request](screens/api_me_unauthorized.png)

---

## 🗺️ Frontend Routes

| Route | Description | Access |
|---|---|---|
| `/` | Main page | Public |
| `/login` | User login | Public |
| `/signup` | Account registration | Public |
| `/profile` | Personal profile | Protected |
| `/game` | Character management and gameplay | Protected |
| `/guilds` | Guild management | Protected |

The frontend checks authentication before displaying protected pages.

If a user attempts to access a protected page without a valid session, they are redirected to the login page.

Backend authentication is also enforced independently of frontend route protection.

---

## 🗄️ Database Architecture

The application uses PostgreSQL to store user accounts, profiles, characters, inventory, paintings, puzzle attempts, and guild information.

### Database Entities

| Entity | Description |
|---|---|
| `users` | User accounts and password hashes |
| `profiles` | Personal user information |
| `players` | RPG characters |
| `inventory` | Character items |
| `paintings` | Discovered paintings |
| `painting_catalog` | Available paintings |
| `puzzle_attempts` | Mini-game attempts and results |
| `guilds` | Magical guilds |
| `guild_memberships` | Relationships between characters and guilds |

### Database Relationships

```mermaid
erDiagram
    USERS ||--|| PROFILES : has
    USERS ||--o{ PLAYERS : owns
    USERS ||--o{ GUILDS : creates
    PLAYERS ||--o{ INVENTORY : contains
    PLAYERS ||--o{ PAINTINGS : discovers
    PLAYERS ||--o{ PUZZLE_ATTEMPTS : makes
    PAINTING_CATALOG ||--o{ PUZZLE_ATTEMPTS : contains
    PLAYERS ||--o{ GUILD_MEMBERSHIPS : joins
    GUILDS ||--o{ GUILD_MEMBERSHIPS : includes
```

| Relationship | Implementation |
|---|---|
| One-to-One | One user has one personal profile |
| One-to-Many | One user can own multiple characters |
| Many-to-Many | Characters can belong to multiple guilds, and guilds can contain multiple characters |

The many-to-many relationship is implemented using the `guild_memberships` junction table.

### Database Seeding

The application automatically populates the database with initial demonstration records, including users, characters, profiles, paintings, guilds, and puzzle attempts.

![Database Tables](screens/databases.png)

![Database Records](screens/data.png)

---

## 🌐 REST API

The application provides public and protected REST API endpoints.

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/health` | Check backend status | No |
| POST | `/api/auth/signup` | Register a new user | No |
| POST | `/api/auth/login` | Authenticate a user | No |
| GET | `/api/me` | Get current user information | Yes |
| GET | `/api/players` | Get personal characters | Yes |
| POST | `/api/players` | Create a character | Yes |
| GET | `/api/players/{id}` | Get character details | Yes |
| PUT | `/api/players/{id}` | Update a character | Yes |
| DELETE | `/api/players/{id}` | Delete a character | Yes |
| GET | `/api/paintings` | Get painting catalog | No |
| GET | `/api/guilds` | Get available guilds | No |
| POST | `/api/attempts` | Start a puzzle | Yes |
| PATCH | `/api/attempts/{id}` | Submit a puzzle move | Yes |
| DELETE | `/api/attempts/{id}` | Delete a puzzle attempt | Yes |

Registration and login are public because users must be able to obtain their first authentication token.

Additional CRUD endpoints and request examples are available in [API.md](API.md).

### Public API Example

![Public Paintings API](screens/api_paintings.png)

### Error Handling

The application handles invalid requests, authentication errors, missing resources, and permission errors.

| Status Code | Description |
|---|---|
| `200 OK` | Successful request |
| `201 Created` | Resource successfully created |
| `204 No Content` | Successful operation without response body |
| `400 Bad Request` | Invalid request data |
| `401 Unauthorized` | Missing or invalid authentication |
| `403 Forbidden` | Insufficient permissions |
| `404 Not Found` | Resource does not exist |
| `409 Conflict` | Resource conflict |

![Error Handling](screens/error.png)

---

## 🐳 Docker Architecture

Unlike my previous assignments, the frontend and backend now run as separate Docker services.

```mermaid
flowchart TD
    A["Browser — localhost:8084"]
    B["Frontend — Nginx"]
    C["Backend — Kotlin / Ktor"]
    D["Database — PostgreSQL"]
    E[("Persistent Docker Volume")]

    A -->|"HTTP"| B
    B -->|"REST API / Reverse Proxy"| C
    C -->|"JDBC / SQL"| D
    D --> E
```

| Service | Responsibility |
|---|---|
| `frontend` | Serves HTML, CSS, and JavaScript |
| `backend` | Handles authentication, REST API, and game logic |
| `db` | Stores persistent application data |

All services communicate through the Docker network.

PostgreSQL uses a named volume to preserve data after container restarts.

![Docker Build](screens/build.png)

---

## 🚀 How to Run the Project

### Prerequisites

- Docker Desktop
- Git
- Postman — optional, for API testing

### Step 1 — Clone the Repository

Clone this repository and open its root directory in a terminal.

### Step 2 — Configure Environment Variables

On Windows:

```cmd
copy .env.example .env
```

On Linux or macOS:

```bash
cp .env.example .env
```

Open `.env` and configure the database password and JWT secret.

```dotenv
APP_PORT=8084
POSTGRES_DB=mystical_manor
POSTGRES_USER=manor_user
POSTGRES_PASSWORD=your_database_password
JWT_SECRET=your_random_secret_at_least_32_characters
DEMO_PASSWORD=ManorDemo2026!
```

The `.env` file contains sensitive configuration and should not be committed to GitHub.

### Step 3 — Build and Start the Application

Make sure Docker Desktop is running.

```bash
docker compose up --build -d
```

### Step 4 — Check Running Services

```bash
docker compose ps
```

The frontend, backend, and database services should be running.

### Step 5 — Open the Application

| Resource | URL |
|---|---|
| Main Page | http://localhost:8084 |
| Login | http://localhost:8084/login |
| Registration | http://localhost:8084/signup |
| Profile | http://localhost:8084/profile |
| Game | http://localhost:8084/game |
| Guilds | http://localhost:8084/guilds |
| Health API | http://localhost:8084/api/health |

### Demo Account

The application includes demonstration accounts for local testing.

| Field | Value |
|---|---|
| Username | `demo1` |
| Password | `ManorDemo2026!` |

Additional accounts are available from `demo2` to `demo10`.

The default password applies if `DEMO_PASSWORD` was not changed before database initialization.

---

## 🧪 Postman Testing

The project includes a Postman Collection with 52 requests covering authentication, protected endpoints, CRUD operations, and game functionality.

Collection file:

```text
postman/ManorAuth.postman_collection.json
```

To test the API:

1. Open Postman.
2. Import the collection.
3. Set the collection variable `baseUrl` to `http://localhost:8084`.
4. Run the collection.

The collection is designed to automatically obtain and reuse JWT access tokens for protected requests.

---

## 💾 Database Persistence

To stop the application:

```bash
docker compose down
```

To restart it:

```bash
docker compose up -d
```

User accounts, characters, inventory, and game progress remain stored in the PostgreSQL named volume.

To completely reset the application database:

```bash
docker compose down -v
```

**Warning:** This command permanently removes the database volume and its stored data.

---

## 📂 Project Structure

```text
MysticalManor/
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── auth.js
├── src/
│   └── main/
│       └── kotlin/
│           ├── Accounts.kt
│           ├── ResourceCrud.kt
│           ├── WebMain.kt
│           ├── CursedPainting.kt
│           └── ...
├── postman/
│   └── ManorAuth.postman_collection.json
├── screens/
├── Dockerfile
├── compose.yaml
├── build.gradle.kts
├── settings.gradle.kts
├── .env.example
├── .gitignore
├── API.md
├── CHANGELOG.md
└── README.md
```

---

## 📚 Assignment Requirements

| Requirement | Implementation |
|---|---|
| At least 3 related entities | 9 database entities |
| One-to-one relationship | Users and Profiles |
| One-to-many relationship | Users and Players |
| Many-to-many relationship | Players and Guilds |
| Database prepopulation | Automatic database seeding |
| CRUD operations | Character and resource management |
| Public GET endpoints | Health, painting catalog, guild catalog |
| Protected modification endpoints | JWT authentication |
| Signup and Login | Account authentication |
| At least 2 protected frontend routes | Profile, Game, Guilds |
| Current user information | Personal Profile |
| Username update | Account settings |
| Password change | Account settings |
| Error and loading states | Frontend and backend handling |
| Separate Docker services | Frontend, Backend, Database |
| API documentation | API.md |
| Postman Collection | 52 prepared requests |
