# API
Base URL http://localhost:8084. JSON bodies; IDs are positive integers. Variables in examples are replaced by actual IDs; playerId and paintingId in JSON are numbers. Responses: 200 JSON resource/list, 201 created resource, 204 empty, 400 invalid input, 401 missing/invalid token, 403 forbidden, 404 missing, 409 conflict. Login returns accessToken; profile returns id, username, bio; guild returns id, name, description, ownerId; player and puzzle responses use PlayerView and PuzzleView in Kotlin.

| Method | URL | Auth | Example body | Status |
|---|---|---|---|---|
| GET | `/api/health` | Public | — | 200 |
| GET | `/api/paintings` | Public | — | 200 |
| GET | `/api/paintings/{{paintingId}}` | Public | — | 200 |
| POST | `/api/players` | Public | `{"name": "No", "characterClass": "Artist"}` | 401 |
| POST | `/api/auth/signup` | Public | `{"username": "{{username}}", "password": "TestPass2026!"}` | 201 |
| POST | `/api/auth/login` | Public | `{"username": "{{username}}", "password": "TestPass2026!"}` | 200 |
| GET | `/api/me` | Bearer | — | 200 |
| PATCH | `/api/me` | Bearer | `{"username": "{{username}}_new"}` | 200 |
| GET | `/api/profile` | Bearer | — | 200 |
| PUT | `/api/profile` | Bearer | `{"bio": "Explorer"}` | 200 |
| DELETE | `/api/profile` | Bearer | — | 204 |
| POST | `/api/profile` | Bearer | `{"bio": "Restored"}` | 201 |
| POST | `/api/players` | Bearer | `{"name": "Test Hero", "characterClass": "Artist"}` | 201 |
| GET | `/api/players` | Bearer | — | 200 |
| GET | `/api/players/{{playerId}}` | Bearer | — | 200 |
| PUT | `/api/players/{{playerId}}` | Bearer | `{"name": "Updated Hero", "characterClass": "Artist"}` | 200 |
| POST | `/api/players/{{playerId}}/actions` | Bearer | `{"action": "gallery"}` | 200 |
| POST | `/api/players/{{playerId}}/actions` | Bearer | `{"action": "explore"}` | 200 |
| GET | `/api/players/{{playerId}}/inventory` | Bearer | — | 200 |
| GET | `/api/players/{{playerId}}/paintings` | Bearer | — | 200 |
| POST | `/api/attempts` | Bearer | `{"playerId": "{{playerId}}", "paintingId": "{{paintingId}}"}` | 201 |
| GET | `/api/attempts` | Bearer | — | 200 |
| GET | `/api/players/{{playerId}}/attempts` | Bearer | — | 200 |
| GET | `/api/paintings/{{paintingId}}/attempts` | Bearer | — | 200 |
| GET | `/api/attempts/{{attemptId}}` | Bearer | — | 200 |
| PATCH | `/api/attempts/{{attemptId}}` | Bearer | `{"runes": ["SUN", "MOON", "STAR"]}` | 200 |
| DELETE | `/api/attempts/{{attemptId}}` | Bearer | — | 204 |
| GET | `/api/guilds` | Public | — | 200 |
| POST | `/api/guilds` | Bearer | `{"name": "Guild {{username}}", "description": "Test"}` | 201 |
| GET | `/api/guilds/{{guildId}}` | Public | — | 200 |
| PUT | `/api/guilds/{{guildId}}` | Bearer | `{"name": "Updated {{username}}", "description": "Updated"}` | 200 |
| POST | `/api/guilds/{{guildId}}/members` | Bearer | `{"playerId": "{{playerId}}"}` | 201 |
| GET | `/api/guilds/{{guildId}}/members` | Bearer | — | 200 |
| DELETE | `/api/guilds/{{guildId}}/members/{{playerId}}` | Bearer | — | 204 |
| DELETE | `/api/guilds/{{guildId}}` | Bearer | — | 204 |
| DELETE | `/api/players/{{playerId}}` | Bearer | — | 204 |
| POST | `/api/me/password` | Bearer | `{"currentPassword": "TestPass2026!", "newPassword": "NewPass2026!"}` | 204 |
| GET | `/api/me` | Bearer | — | 401 |
| POST | `/api/auth/login` | Public | `{"username": "{{username}}_new", "password": "NewPass2026!"}` | 200 |
| DELETE | `/api/me` | Bearer | — | 204 |

## Additional resource CRUD

| Method | URL | Auth | Example body | Status |
|---|---|---|---|---|
| POST | `/api/players/{{playerId}}/inventory` | Bearer | `{"name": "TestRecord"}` | 201 |
| GET | `/api/players/{{playerId}}/inventory/TestRecord` | Bearer | `null` | 200 |
| PUT | `/api/players/{{playerId}}/inventory/TestRecord` | Bearer | `{"name": "UpdatedRecord"}` | 200 |
| DELETE | `/api/players/{{playerId}}/inventory/UpdatedRecord` | Bearer | `null` | 204 |
| POST | `/api/players/{{playerId}}/paintings` | Bearer | `{"name": "TestRecord"}` | 201 |
| GET | `/api/players/{{playerId}}/paintings/TestRecord` | Bearer | `null` | 200 |
| PUT | `/api/players/{{playerId}}/paintings/TestRecord` | Bearer | `{"name": "UpdatedRecord"}` | 200 |
| DELETE | `/api/players/{{playerId}}/paintings/UpdatedRecord` | Bearer | `null` | 204 |
| POST | `/api/paintings` | Bearer | `{"title": "Canvas {{username}}", "description": "Test canvas", "difficulty": 3, "rewardGold": 12, "rewardXp": 20}` | 201 |
| GET | `/api/paintings/{{customPaintingId}}` | Bearer | `null` | 200 |
| PUT | `/api/paintings/{{customPaintingId}}` | Bearer | `{"title": "Canvas {{username}}", "description": "Updated canvas", "difficulty": 3, "rewardGold": 12, "rewardXp": 20}` | 200 |
| DELETE | `/api/paintings/{{customPaintingId}}` | Bearer | `null` | 204 |
