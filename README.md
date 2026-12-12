<div align="center">

# ✦ MYSTICAL MANOR ✦
### B E Y O N D &nbsp; T H E &nbsp; F R A M E

*Every painting is a doorway. Every doorway hides a secret.*

![Kotlin](https://img.shields.io/badge/Kotlin-2.0.21-7962A8?style=for-the-badge&logo=kotlin&logoColor=white)
![Ktor](https://img.shields.io/badge/Ktor-Backend-292438?style=for-the-badge)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-41698A?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-327BA8?style=for-the-badge&logo=docker&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Authentication-B99A60?style=for-the-badge)

**Web Development · Endterm Project · KBTU · 2026**

[About](#-about-the-project) · [Gameplay](#-the-adventure) · [Quick Start](#-quick-start) · [API](#-api--testing) · [Database](#-architecture--database)

<img src="screenshots/mainpage.png" alt="Mystical Manor home page" width="100%">

✧ ───────────────────── ✧

</div>

## ✦ About the project

Mystical Manor is a fantasy adventure web application I developed for my Web Development course. I wanted to turn a regular database-driven application into a small playable world, where exploring rooms, discovering paintings and solving puzzles are all part of the same journey.

This final version brings together my previous assignments: containerization, database integration, REST API, authentication and frontend development.

## ✦ The adventure

Create a character, explore the manor, discover enchanted paintings and step beyond their frames. Each painting leads to a themed world with a rune seal waiting to be broken.

```mermaid
flowchart LR
    A[Grand Hall] --> B[Living Gallery]
    A <--> C[Library]
    B --> D[Painted World]
    D --> E[Rune Seal]
    E --> F[Rewards & Progress]
    F --> B
    classDef manor fill:#292438,stroke:#B99A60,color:#F3E8D2;
    class A,B,C,D,E,F manor;
```

| Feature | What you can do |
| :--- | :--- |
| 🏰 **Explore** | Visit the Grand Hall, Library and Living Gallery. |
| 🎭 **Create a hero** | Choose Artist, Explorer or Mage; manage your characters. |
| 🖼️ **Enter paintings** | Discover eight themed worlds and their stories. |
| 🔮 **Break rune seals** | Solve combinations, review clues and earn gold and XP. |
| 📖 **Keep a journal** | Track discoveries, inventory and restoration progress. |
| ⚔️ **Join guilds** | Create, edit, join and leave guilds. |

<img src="screenshots/maingame.png" alt="Manor gameplay" width="100%">

<table>
<tr><td width="50%"><img src="screenshots/puzzle.png" alt="Inside a painting"><br><b>Beyond the frame</b></td><td width="50%"><img src="screenshots/newrunes.png" alt="Rune interface"><br><b>The ancient rune seal</b></td></tr>
<tr><td><img src="screenshots/solvepuzzle.png" alt="Puzzle solved"><br><b>Breaking the curse</b></td><td><img src="screenshots/closepuzzle.png" alt="Leaving the puzzle"><br><b>Returning to the manor</b></td></tr>
<tr><td><img src="screenshots/journal.png" alt="Expedition journal"><br><b>Expedition journal</b></td><td><img src="screenshots/newguilds.png" alt="Guilds"><br><b>Guild hall</b></td></tr>
</table>

## ✦ The public exhibition

Visitors can browse the painting collection without an account. Search, difficulty filters, sorting and pagination are handled by the backend. Query parameters are preserved in the URL, including after a page reload.

<table><tr><td width="50%"><img src="screenshots/gallery.png" alt="Public gallery"><br><b>Painting collection</b></td><td width="50%"><img src="screenshots/filter.png" alt="Gallery filters"><br><b>Search, filter & sort</b></td></tr></table>

## ✦ Accounts & security

Players register their own accounts, sign in and manage their profiles. Passwords are hashed with BCrypt, protected requests use JWT, and the backend checks resource ownership. Signing out or changing a password invalidates existing tokens. No demo accounts are pre-created.

<table><tr><td width="50%"><img src="screenshots/register.png" alt="Registration"><br><b>Registration</b></td><td width="50%"><img src="screenshots/sign.png" alt="Sign in"><br><b>Sign in</b></td></tr></table>

<img src="screenshots/profile.png" alt="User profile" width="100%">

## ✦ Quick start

**Requirements:** Docker Desktop with Linux containers, Git (optional), and a web browser. No local Kotlin or PostgreSQL installation is needed.

Open Windows CMD in the project root (where `compose.yaml` is located).

**1. Configure the environment**

```cmd
copy .env.example .env
notepad .env
```

Set your own `POSTGRES_PASSWORD` and `JWT_SECRET` in `.env`. The JWT secret must contain at least 32 characters. To generate one:

```cmd
powershell -NoProfile -Command "[guid]::NewGuid().ToString()+[guid]::NewGuid().ToString()"
```

**2. Build and start the application**

```cmd
docker compose -p manor-endterm up --build -d
```

**3. Check the services**

```cmd
docker compose -p manor-endterm ps
curl -i http://localhost:8084/api/health
```

The health endpoint should return `200 OK`.

**4. Enter the manor**

<div align="center">

[![Enter the Manor](https://img.shields.io/badge/✦_ENTER_THE_MANOR-localhost%3A8084-B99A60?style=for-the-badge)](http://localhost:8084)

</div>

Register an account, create a character and begin exploring.

To stop the application while keeping saved data:

```cmd
docker compose -p manor-endterm down
```

<details>
<summary>Troubleshooting</summary>

- Make sure Docker Desktop is running.
- If port 8084 is occupied, change `APP_PORT` in `.env` and the Postman `baseUrl` accordingly.
- Check backend logs: `docker compose -p manor-endterm logs backend`.
- Do not commit `.env` or reuse an old demo database for submission.
- Avoid `down -v` unless you intend to delete saved data.

</details>

## ✦ Architecture & database

The application runs in three Docker Compose services. The frontend uses HTML, CSS animations and JavaScript ES modules, with API requests separated from UI logic.

```mermaid
flowchart TD
    A[Browser] --> B[Nginx / Frontend]
    B -->|REST / JSON / JWT| C[Kotlin / Ktor Backend]
    C -->|JDBC / SQL| D[(PostgreSQL)]
    D --- E[(Persistent Volume)]
    classDef manor fill:#292438,stroke:#B99A60,color:#F3E8D2;
    class A,B,C,D,E manor;
```

The relational database contains nine tables, including users, profiles, players, inventory, discovered paintings, painting catalog, puzzle attempts, guilds and guild memberships.

| Relationship | Example |
| :--- | :--- |
| One-to-one (optional) | User → Profile |
| One-to-many | User → Characters |
| One-to-many | Character → Puzzle attempts |
| Many-to-many | Characters ↔ Guilds |

<table><tr><td width="50%"><img src="screenshots/databases.png" alt="Database tables"><br><b>Database structure</b></td><td width="50%"><img src="screenshots/databases_data.png" alt="Database records"><br><b>Stored records</b></td></tr></table>

## ✦ API & testing

The REST API includes public and protected endpoints, CRUD operations, validation and server-side game logic.

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| GET | `/api/gallery` | Search, filter, sort and paginate paintings |
| POST | `/api/auth/signup` | Register |
| POST | `/api/auth/login` | Obtain JWT |
| GET / POST | `/api/players` | List or create characters |
| PUT / DELETE | `/api/players/{id}` | Update or delete a character |
| POST | `/api/attempts` | Enter a discovered painting |
| PATCH | `/api/attempts/{id}` | Submit runes |
| GET / POST | `/api/guilds` | Browse or create guilds |

Import the [Postman collection](postman/ManorEndterm.postman_collection.json) and run it in order. It creates temporary test credentials at runtime. See [API documentation](API.md) for the complete endpoint list.

## ✦ Project structure

```text
MysticalManor/
├── frontend/          # UI, styles, API services and Nginx
├── src/main/kotlin/   # REST API, authentication and game logic
├── postman/           # API test collection
├── screenshots/       # Project screenshots
├── compose.yaml       # Three application services
├── Dockerfile         # Backend build
├── .env.example       # Environment template
├── API.md             # API reference
└── README.md
```

<div align="center">

✧ ───────────────────── ✧

### Created by Anastassiya Larionova

KBTU · Software Engineering · Web Development

*Some secrets are meant to be discovered.*

✦

</div>
