# Rapport Technique — Plateforme AtlasStay / Maison Atlas

**Sujet :** Plateforme microservices de gestion d’un groupe hôtelier au Maroc  
**Stack principale :** Spring Boot 3.3.5 (Java 17), Spring Cloud 2023.0.3 (Eureka & API Gateway), Spring Data JPA, Spring Security (JWT), Spring Batch 5, Spring AOP, RabbitMQ, MySQL 8, OpenAPI/Swagger, React + Vite + TypeScript + Tailwind CSS.

---

## 1. Contexte et objectifs

La plateforme **AtlasStay / Maison Atlas** permet de gérer un groupe hôtelier présent dans plusieurs régions du Maroc (Marrakech-Safi, Souss-Massa, Fès-Meknès, Casablanca-Settat, Tanger-Tétouan-Al Hoceïma, etc.) autour de trois objectifs métier :

1. **Recherche et consultation (Clients)** : rechercher les hôtels disponibles selon la ville, la région, la catégorie (étoiles) et le budget ; consulter les offres promotionnelles avec leur date d’expiration et leur tarif réduit.
2. **Réservation en ligne** : vérifier la disponibilité en temps réel auprès de `hotel-service`, réserver une ou plusieurs chambres, modifier ou annuler une réservation, et recevoir des notifications.
3. **Espace de gestion Hôtelier** : administrer ses hôtels et ses offres (ajout, modification, suppression), suivre les consultations (`viewsCount`), les réservations (`bookingsCount`), le chiffre d’affaires et les réservations reçues, et exécuter/consulter les traitements **Spring Batch**.

---

## 2. Architecture globale microservices

```mermaid
flowchart LR
    UI["Frontend React + Vite\n(:5173 / :3000)"] --> GW["API Gateway\n(:8090 / :8080)"]
    GW --> CS["client-service\n(:8091 / :8081)"]
    GW --> HS["hotel-service\n(:8092 / :8082)"]
    GW --> RS["reservation-service\n(:8093 / :8083)"]

    CS -.-> EUREKA["discovery-service\nEureka (:8761)"]
    HS -.-> EUREKA
    RS -.-> EUREKA
    GW -.-> EUREKA

    RS -- "REST synchrone\n(dispo / blocage / libération)" --> HS
    CS -- "REST synchrone\n(historique / clients hôtel)" --> RS

    HS -- "offer.published" --> RMQ["RabbitMQ\nhotel.events.exchange"]
    RS -- "reservation.created/updated/cancelled" --> RMQ
    RMQ --> CS
    RMQ --> HS

    CS --> DB1[("MySQL: client_db")]
    HS --> DB2[("MySQL: hotel_db\n+ Spring Batch")]
    RS --> DB3[("MySQL: reservation_db")]
```

| Microservice | Base de données | Responsabilités |
|---|---|---|
| `discovery-service` | — | Annuaire de services Netflix Eureka (`:8761`) |
| `api-gateway` | — | Point d’entrée unique, routage dynamique `lb://`, CORS global |
| `client-service` | `client_db` | Inscription/connexion JWT, profil, historique, notifications |
| `hotel-service` | `hotel_db` | CRUD hôtels/offres, recherche, disponibilité, stats, Spring Batch & AOP |
| `reservation-service` | `reservation_db` | Cycle de vie des réservations (`CONFIRMED`, `MODIFIED`, `CANCELLED`) |

---

## 3. Diagramme de cas d’utilisation

```mermaid
flowchart LR
    Client(("Client"))
    Hotelier(("Hôtelier"))
    Batch(("Système\nSpring Batch"))

    subgraph AtlasStay["Plateforme AtlasStay / Maison Atlas"]
        UC1(["S'inscrire / Se connecter (JWT)"])
        UC2(["Rechercher hôtels & offres"])
        UC3(["Vérifier disponibilité"])
        UC4(["Réserver / Modifier / Annuler"])
        UC5(["Consulter historique & profil"])
        UC6(["Consulter notifications"])
        UC7(["Gérer ses hôtels (CRUD)"])
        UC8(["Publier / Modifier / Supprimer des offres"])
        UC9(["Consulter stats & réservations reçues"])
        UC10(["Expirer les offres dépassées"])
        UC11(["Générer rapport statistique"])
    end

    Client --> UC1
    Client --> UC2
    Client --> UC3
    Client --> UC4
    Client --> UC5
    Client --> UC6

    Hotelier --> UC1
    Hotelier --> UC7
    Hotelier --> UC8
    Hotelier --> UC9
    Hotelier --> UC10
    Hotelier --> UC11

    Batch --> UC10
    Batch --> UC11
```

---

## 4. Diagramme de classes métier

```mermaid
classDiagram
    class User {
        +Long id
        +String email
        +String password
        +String firstName
        +String lastName
        +String phone
        +String city
        +Role role
        +LocalDateTime createdAt
    }

    class Notification {
        +Long id
        +Long userId
        +String title
        +String message
        +NotificationType type
        +Long referenceId
        +boolean read
        +LocalDateTime createdAt
    }

    class Hotel {
        +Long id
        +String name
        +String city
        +String region
        +String address
        +String description
        +int stars
        +BigDecimal pricePerNight
        +int totalRooms
        +int availableRooms
        +String amenities
        +Long ownerId
    }

    class Offer {
        +Long id
        +String title
        +String description
        +BigDecimal originalPrice
        +BigDecimal discountedPrice
        +LocalDate startDate
        +LocalDate expirationDate
        +OfferStatus status
        +long viewsCount
        +long bookingsCount
    }

    class OfferBatchReport {
        +Long id
        +LocalDateTime reportDate
        +long totalOffers
        +long activeOffers
        +long expiredOffers
        +long totalViews
        +long totalBookings
        +double conversionRate
        +String summary
    }

    class Reservation {
        +Long id
        +Long clientId
        +String clientEmail
        +Long hotelId
        +String hotelName
        +String hotelCity
        +Long offerId
        +LocalDate checkInDate
        +LocalDate checkOutDate
        +int guests
        +int rooms
        +BigDecimal totalPrice
        +ReservationStatus status
    }

    User "1" --> "*" Notification : reçoit (via userId)
    User "1" --> "*" Hotel : gère (ownerId)
    User "1" --> "*" Reservation : effectue (clientId)
    Hotel "1" --> "*" Offer : propose
    Hotel "1" --> "*" Reservation : concerne (hotelId)
    Offer "0..1" --> "*" Reservation : appliquée à (offerId)
    Offer "*" ..> OfferBatchReport : agrégée par Batch
```

---

## 5. Diagrammes de séquence

### 5.1 Création d’une réservation (synchrone + asynchrone)

```mermaid
sequenceDiagram
    actor C as Client (React)
    participant GW as API Gateway
    participant RS as reservation-service
    participant HS as hotel-service
    participant RMQ as RabbitMQ
    participant CS as client-service

    C->>GW: POST /api/reservations (JWT)
    GW->>RS: Transmet la requête
    RS->>HS: GET /api/hotels/{id}/availability (sync REST)
    HS-->>RS: available=true, pricePerNight
    opt offerId fourni
        RS->>HS: GET /api/offers/{offerId}
        HS-->>RS: discountedPrice, status=ACTIVE
    end
    RS->>HS: POST /api/hotels/{id}/rooms/reserve?rooms=N
    HS-->>RS: 200 OK (chambres bloquées)
    RS->>RS: Sauvegarde Reservation (CONFIRMED)
    RS-->>RMQ: Publish reservation.created
    RS-->>C: 201 Created (ReservationDto)
    RMQ-->>CS: Consume ReservationEvent -> crée notification client
    RMQ-->>HS: Consume ReservationEvent -> incrémente bookingsCount
```

### 5.2 Publication d’une offre (Spring AOP + RabbitMQ)

```mermaid
sequenceDiagram
    actor H as Hôtelier (React)
    participant HS as hotel-service
    participant AOP as OfferNotificationAspect
    participant RMQ as RabbitMQ
    participant CS as client-service
    participant RS as reservation-service

    H->>HS: POST /api/offers/hotel/{hotelId} (JWT)
    HS->>HS: OfferService.createOffer() sauvegarde Offer
    HS-->>AOP: @AfterReturning (OfferDto ACTIVE)
    AOP->>RMQ: Publish offer.published (OfferPublishedEvent)
    HS-->>H: 201 Created
    RMQ-->>CS: Consume OfferPublishedEvent
    CS->>RS: GET /api/reservations/hotel/{hotelId}/clients
    RS-->>CS: Liste distincte des clientIds
    CS->>CS: Persiste une Notification NEW_OFFER par client
```

### 5.3 Traitement automatisé Spring Batch

```mermaid
sequenceDiagram
    actor Trigger as Scheduler (01:00 / 01:30) ou Hôtelier
    participant BC as BatchController / OfferBatchScheduler
    participant JL as JobLauncher
    participant Job1 as expireOffersJob
    participant Job2 as offerStatsReportJob
    participant DB as hotel_db (MySQL)

    Trigger->>BC: POST /api/hotels/batch/expire-offers
    BC->>JL: run(expireOffersJob, timestamp)
    JL->>Job1: Reader (ACTIVE & expirationDate < today)
    Job1->>Job1: Processor (status = EXPIRED)
    Job1->>DB: Writer saveAll()
    Job1-->>BC: BatchStatus.COMPLETED (expiredCount)

    Trigger->>BC: POST /api/hotels/batch/generate-report
    BC->>JL: run(offerStatsReportJob, timestamp)
    JL->>Job2: Tasklet calcule totaux & conversionRate
    Job2->>DB: Sauvegarde OfferBatchReport
    Job2-->>BC: BatchStatus.COMPLETED (latestReport)
```

---

## 6. Sécurité, AOP et Documentation OpenAPI

- **Spring Security + JWT (`jjwt 0.12.6`)** : authentification stateless par token Bearer signé HS256 partagé entre `client-service`, `hotel-service` et `reservation-service`. Les mutations d’hôtels, d’offres, les statistiques et les jobs Batch sont protégés par `ROLE_HOTELIER` / `ROLE_ADMIN`.
- **Spring AOP** :
  - `LoggingAspect` (sur les 3 services métier) : mesure et journalise le temps d’exécution (en ms) et les exceptions de chaque contrôleur/service.
  - `OfferNotificationAspect` (`hotel-service`) : journal d’audit et publication asynchrone de `OfferPublishedEvent` via `@AfterReturning`.
  - `ReservationAuditAspect` (`reservation-service`) : traçabilité des transitions `CONFIRMED` / `MODIFIED` / `CANCELLED`.
- **OpenAPI / Swagger UI** (`springdoc-openapi 2.6.0`) :
  - `client-service` : `/swagger-ui.html` (`:8091` en local XAMPP / `:8081` en Docker)
  - `hotel-service` : `/swagger-ui.html` (`:8092` / `:8082`)
  - `reservation-service` : `/swagger-ui.html` (`:8093` / `:8083`)
- **Confirmation email & Notifications Email (`spring-boot-starter-mail`)** :
  - Inscription avec génération d'un **code OTP à 6 chiffres** (expiration 15 min) envoyé par email (`POST /api/auth/register`, `POST /api/auth/verify-email`, `POST /api/auth/resend-verification`). Connexion bloquée (`403 EMAIL_NOT_VERIFIED`) tant que l'email n'est pas confirmé.
  - Mot de passe oublié / réinitialisation par code email (`POST /api/auth/forgot-password`, `POST /api/auth/reset-password`).
  - Notifications email automatiques (HTML aux couleurs *Maison Atlas*) lors de chaque confirmation/modification/annulation de réservation et publication d'offre.
  - Mode développement intégré : si `MAIL_ENABLED=false`, le code OTP est journalisé côté serveur et affiché en bandeau *Mode développement* dans l'UI. Avec Gmail SMTP : définir `MAIL_ENABLED=true`, `MAIL_USERNAME=<gmail>` et `MAIL_PASSWORD=<App Password Google 16 caractères>`.
- **Collection Postman** : [AtlasStay.postman_collection.json](AtlasStay.postman_collection.json) (prête à importer dans Postman avec récupération automatique du JWT lors du Login).

---

## 7. Scénario de soutenance / démonstration recommandé

1. **Présentation architecture** : ouvrir Eureka (`http://localhost:8761`) et montrer les 4 services enregistrés (`API-GATEWAY`, `CLIENT-SERVICE`, `HOTEL-SERVICE`, `RESERVATION-SERVICE`).
2. **Parcours Client** (`client@atlasstay.ma` / `Client123!`) :
   - Explorer les sanctuaires sur `/` et `/hotels` (carte interactive du Maroc + filtres).
   - Ouvrir une fiche hôtel `/hotels/1`, vérifier la disponibilité, réserver avec une offre promotionnelle.
   - Aller dans **Mon Espace** : voir la réservation, la modifier/annuler et consulter les notifications.
3. **Parcours Hôtelier** (`hotelier@atlasstay.ma` / `Hotelier123!`) :
   - Consulter les KPIs (vues, réservations, taux de conversion).
   - Ajouter/modifier un hôtel ou une offre, puis ouvrir **Réservations Clients** pour visualiser les réservations reçues et le chiffre d’affaires actif.
   - Ouvrir **Traitements Spring Batch** : lancer `expireOffersJob` (passe *Promo Flash Corniche* en `EXPIRED`) puis `offerStatsReportJob` pour générer un rapport horodaté.
4. **Tests API & Qualité** : montrer Swagger UI et la collection Postman, puis le résultat `mvn clean test` (H2) et `npm run build` (`tsc -b && vite build`).
