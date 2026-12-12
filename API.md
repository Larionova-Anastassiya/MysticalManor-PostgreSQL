# REST API
Base URL: http://localhost:8084/api. JSON requests use Content-Type: application/json. Protected requests use Authorization: Bearer <accessToken>. Error body: {"error":"message"} for handled exceptions; authentication failures may have no body. 200 success, 201 created, 204 no content, 400 validation, 401 missing/invalid token, 403 forbidden, 404 missing or inaccessible player, 409 conflict.

| Method | Path | Access | Body / purpose |
|---|---|---|---|
| GET | /health | Public | Service status |
| GET | /gallery | Public | search, difficulty=all/easy/hard, ordering=title/-title/difficulty/-reward, page=1, pageSize=4 (1–50); count,page,pageSize,results |
| GET | /paintings | Public | Full painting catalog |
| GET | /paintings/{id} | Public | Painting detail |
| POST | /auth/signup | Public | username,password |
| POST | /auth/login | Public | username,password → accessToken |
| POST | /auth/logout | JWT | Revoke existing tokens |
| GET | /me | JWT | Current account |
| PATCH | /me | JWT | username |
| POST | /me/password | JWT | currentPassword,newPassword |
| DELETE | /me | JWT | Delete account |
| GET | /profile | JWT | Profile |
| POST | /profile | JWT | bio |
| PUT | /profile | JWT | bio |
| DELETE | /profile | JWT | Delete profile |
| GET | /players | JWT | Own characters |
| POST | /players | JWT | name,characterClass (Artist/Explorer/Mage) |
| GET | /players/{id} | Owner | Character detail |
| PUT | /players/{id} | Owner | name,characterClass |
| DELETE | /players/{id} | Owner | Delete character and progress |
| POST | /players/{id}/actions | Owner | action: hall/gallery/library/explore/ability |
| GET | /players/{id}/inventory | Owner | Earned items |
| GET | /players/{id}/paintings | Owner | Discoveries |
| GET | /players/{id}/attempts | Owner | Character puzzle history |
| GET | /attempts | JWT | Own attempts |
| GET | /paintings/{id}/attempts | JWT | Own attempts for painting |
| POST | /attempts | Owner | playerId,paintingId; discovered painting in Gallery |
| GET | /attempts/{id} | Owner | Attempt details |
| PATCH | /attempts/{id} | Owner | runes: array of 3 SUN/MOON/STAR/KEY |
| DELETE | /attempts/{id} | Owner | Delete attempt |
| GET | /guilds | Public | Guild list |
| GET | /guilds/{id} | Public | Guild detail |
| POST | /guilds | JWT | name,description |
| PUT | /guilds/{id} | Guild owner | name,description |
| DELETE | /guilds/{id} | Guild owner | Delete guild |
| GET | /guilds/{id}/members | JWT | Character IDs |
| POST | /guilds/{id}/members | JWT | playerId (own character) |
| DELETE | /guilds/{id}/members/{playerId} | Owner | Leave guild |
