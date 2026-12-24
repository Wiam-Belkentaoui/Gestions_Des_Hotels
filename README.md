# AtlasStay — Plateforme Microservices de Gestion Hôtelière au Maroc

Plateforme complète de gestion d'un groupe hôtelier présent sur l'ensemble du territoire marocain, construite avec **Spring Boot 3.3.5 (Java 17)**, **Spring Cloud 2023.0.3 (Eureka & API Gateway)**, **MySQL 8**, **RabbitMQ**, **Spring Batch**, **Spring Security (JWT)**, **Spring AOP** et un frontend moderne **React + Vite + TypeScript + Tailwind CSS**.

---

## Architecture globale

```mermaid
flowchart LR
    UI["Frontend React + Vite\n(:5173 / :3000)"] --> GW["API Gateway\n(:8080)"]
    GW --> CS["client-service\n(:8081)"]
    GW --> HS["hotel-service\n(:8082)"]
    GW --> RS["reservation-service\n(:8083)"]

    CS -.-> EUREKA["discovery-service\nEureka (:8761)"]
    HS -.-> EUREKA
    RS -.-> EUREKA
    GW -.-> EUREKA

    RS -- "REST synchrone\n(dispo / blocage / libération)" --> HS
    CS -- "REST synchrone\n(historique réservations / clients)" --> RS

    HS -- "offer.published" --> RMQ["RabbitMQ\nhotel.events.exchange"]
    RS -- "reservation.created/updated/cancelled" --> RMQ
    RMQ --> CS
    RMQ --> HS

    CS --> DB1[("MySQL: client_db")]
    HS --> DB2[("MySQL: hotel_db\n+ Spring Batch tables")]
    RS --> DB3[("MySQL: reservation_db")]
```

### Services & Ports

| Composant | Port | Rôle |
|---|---|---|
| `discovery-service` | `8761` | Serveur de découverte Netflix Eureka |
| `api-gateway` | `8080` | Passerelle API unique avec CORS global et routage `lb://` |
| `client-service` | `8081` | Authentification JWT, gestion de profil, historique, notifications RabbitMQ |
| `hotel-service` | `8082` | CRUD hôtels/offres, recherche multicritères, disponibilité, stats, Spring Batch & AOP |
| `reservation-service` | `8083` | Création, modification, annulation de réservations (sync REST + async RabbitMQ) |
| `frontend` | `5173` (dev) / `3000` (Docker) | Interface client & tableau de bord hôtelier |
| `mysql` | `3306` | Bases `client_db`, `hotel_db`, `reservation_db` |
| `rabbitmq` | `5672` / `15672` | Broker de messagerie asynchrone (UI Management sur `:15672`) |

---

## Fonctionnalités clés

- **Recherche & Consultation (Client)** : recherche d'hôtels et d'offres par ville, région marocaine, catégorie (étoiles) et budget max, avec compteur de consultations incrémenté automatiquement (`POST /api/offers/{id}/view`).
- **Réservation en ligne** : vérification synchrone de la disponibilité auprès de `hotel-service`, calcul du tarif (prix hôtel ou offre promotionnelle), blocage/libération des chambres, modification et annulation.
- **Notifications asynchrones (RabbitMQ)** :
  - `offer.published` : déclenché via **Spring AOP** (`OfferNotificationAspect`) après la création d'une offre. `client-service` interroge `reservation-service` pour retrouver les clients ayant déjà réservé cet hôtel et leur crée une notification `NEW_OFFER`.
  - `reservation.*` : `client-service` notifie le client (confirmation, modification, annulation) et `hotel-service` met à jour `bookingsCount` sur l'offre concernée.
- **Traitements automatisés (Spring Batch 5)** :
  - `expireOffersJob` : passe automatiquement les offres `ACTIVE` dont la date d'expiration est dépassée au statut `EXPIRED` (planifié à 01:00 chaque nuit et déclenchable manuellement depuis l'espace hôtelier).
  - `offerStatsReportJob` : génère et persiste un rapport consolidé (`OfferBatchReport`) avec nombre d'offres actives/expirées, vues, réservations et taux de conversion (planifié à 01:30 et déclenchable manuellement).
- **Spring AOP** : journalisation des temps d'exécution et des erreurs (`LoggingAspect` sur les 3 services métier), audit & publication d'événement sur offre (`OfferNotificationAspect`), audit des changements d'état de réservation (`ReservationAuditAspect`).

---

## Comptes de démonstration (seedés automatiquement)

| Rôle | Email | Mot de passe |
|---|---|---|
| Client | `client@atlasstay.ma` | `Client123!` |
| Client 2 | `sara@atlasstay.ma` | `Client123!` |
| Hôtelier | `hotelier@atlasstay.ma` | `Hotelier123!` |

> **Astuce démo Batch** : 6 hôtels marocains et 6 offres sont pré-chargés dans `hotel-service`, dont 1 offre volontairement dépassée mais encore `ACTIVE` (*Promo Flash Corniche*). Connectez-vous en tant qu'**Hôtelier** → onglet **Traitements Spring Batch** → cliquez sur **Lancer l'expiration automatique** pour la voir passer instantanément en `EXPIRED`.

---

## Lancement

### Option 1 : Docker Compose (recommandé)
```bash
docker compose up --build
```
Puis ouvrez `http://localhost:3000`.

### Option 2 : En local (IntelliJ / Maven + Node)
1. Démarrez MySQL 8 (en exécutant `docker/mysql/init.sql`) et RabbitMQ.
2. Lancez les microservices dans l'ordre :
   1. `discovery-service` (`8761`)
   2. `api-gateway` (`8080`)
   3. `client-service` (`8081`)
   4. `hotel-service` (`8082`)
   5. `reservation-service` (`8083`)
3. Démarrez le frontend :
```bash
cd frontend
npm install
npm run dev
```
Ouvrez `http://localhost:5173`.

---

## Vérification des tests et builds

### Backend (Maven — tests offline sur H2)
```bash
mvn clean test
mvn package -DskipTests
```

### Frontend
```bash
cd frontend
npm install
npm run build
```

---

## Documentation technique, Swagger & Postman

- **Rapport technique complet (UML : cas d'utilisation, classes, séquences, architecture)** : [docs/RAPPORT_TECHNIQUE.md](docs/RAPPORT_TECHNIQUE.md)
- **Collection Postman (avec auto-sauvegarde du JWT)** : [docs/AtlasStay.postman_collection.json](docs/AtlasStay.postman_collection.json)
- **Swagger / OpenAPI UI** (remplacez le port selon votre mode de lancement : local `start-all.ps1` / Docker) :
  - `client-service` : `http://localhost:8091/swagger-ui.html` (Docker : `:8081`)
  - `hotel-service` : `http://localhost:8092/swagger-ui.html` (Docker : `:8082`)
  - `reservation-service` : `http://localhost:8093/swagger-ui.html` (Docker : `:8083`)

---

## Endpoints API principaux (via `http://localhost:8080`)

- **Auth & Clients (`client-service`)**
  - `POST /api/auth/register`, `POST /api/auth/login`
  - `GET /api/clients/me`, `PUT /api/clients/me`, `GET /api/clients/me/reservations`
  - `GET /api/notifications/me`, `GET /api/notifications/me/unread-count`, `PUT /api/notifications/{id}/read`, `PUT /api/notifications/me/read-all`
- **Hôtels, Offres & Batch (`hotel-service`)**
  - `GET /api/hotels/search?city=&region=&minStars=&maxPrice=&minRooms=`
  - `GET /api/hotels/{id}`, `GET /api/hotels/{id}/availability`
  - `GET /api/hotels/my-hotels`, `POST /api/hotels`, `PUT /api/hotels/{id}`, `DELETE /api/hotels/{id}` (Hôtelier)
  - `GET /api/hotels/stats/me` (Hôtelier)
  - `GET /api/offers`, `POST /api/offers/{id}/view`
  - `GET /api/offers/my-offers`, `POST /api/offers/hotel/{hotelId}`, `PUT /api/offers/{id}`, `DELETE /api/offers/{id}` (Hôtelier)
  - `POST /api/hotels/batch/expire-offers`, `POST /api/hotels/batch/generate-report`, `GET /api/hotels/batch/reports` (Hôtelier)
- **Réservations (`reservation-service`)**
  - `POST /api/reservations`, `PUT /api/reservations/{id}`, `PUT /api/reservations/{id}/cancel`
  - `GET /api/reservations/my`, `GET /api/reservations/hotel/{hotelId}`, `GET /api/reservations/hotel/{hotelId}/clients`
