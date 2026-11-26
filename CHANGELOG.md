# Authentication extension
- Accounts.kt: BCrypt, JWT, user/profile/guild schema and seed, ownership and CRUD.
- WebMain.kt: JWT plugin, protected routes, owner-aware player creation/listing, error mapping.
- CursedPainting.kt: existing database and game logic preserved; old unprotected route registration removed.
- frontend/: original UI moved to Nginx, auth.js adds profile, login, signup, guilds and route guards; script.js uses authenticated API helper.
- compose.yaml: three services, frontend port 8084, backend internal only.
- Postman and API.md replaced for new API.

## Final CRUD extension
Added ResourceCrud.kt with protected inventory/discovery CRUD and owner-controlled custom catalog CRUD; expanded Postman and API documentation.
