# Travel Guide Platform

## Project README & AI Development Instructions

**Project type:** Travel discovery, personalized trip planning, and resort management platform  
**Initial platform:** Web application  
**Backend:** Python + Django 5.2 + Django REST Framework  
**Frontend:** React 19 + Vite + JavaScript (JSX)  
**Styling:** SCSS (Sass) with a custom design system  
**Database:** SQLite for local development; PostgreSQL for production  
**Future expansion:** Android and iOS applications

## Current repository layout

- `frontend/` — React 19 + Vite single-page app written in JavaScript/JSX, with a custom SCSS design system, three locales (English, Kannada, Hindi), and theme switching. Implements QR scanning, the resort guide, preferences, and the trip planner. See `frontend/README.md`.
- `server/` — Django 5.2 + Django REST Framework foundation with an email-based custom user model, roles, registration, and a health endpoint. Uses SQLite locally and supports PostgreSQL through environment variables. See `server/README.md`.

---

# 1. Project Overview

The Travel Guide Platform is a web application that helps travelers discover destinations, explore attractions, plan trips, and find suitable resorts based on their interests, budget, age group, and travel preferences.

The platform will also allow resort owners to manage their own resort information, accommodation options, services, and activities.

The platform administrator will maintain overall control of the entire system.

The application should provide three primary experiences:

1. Traveler experience — discover places and plan trips.
2. Resort owner experience — manage resort listings and services.
3. Admin experience — manage the entire platform.

The long-term goal is to create a comprehensive travel platform that can support multiple destinations, resorts, travel categories, and user types.

---

# 2. Project Objectives

The platform should:

- Help users discover interesting places to visit.
- Provide personalized travel recommendations.
- Allow users to filter destinations based on their preferences.
- Generate practical travel itineraries.
- Help users discover nearby attractions and services.
- Allow resort owners to manage their own listings.
- Give the administrator complete control over platform operations.
- Support future integrations for maps, navigation, bookings, and payments.
- Be scalable enough to support future mobile applications.

---

# 3. Technology Stack

The stack below reflects the current implementation. Planned additions are marked as such.

| Component         | Technology                                                          |
| ----------------- | ------------------------------------------------------------------- |
| Frontend          | React 19 + Vite                                                     |
| Frontend language | JavaScript (JSX)                                                    |
| Styling           | SCSS (Sass) with custom design tokens and BEM-style classes         |
| Backend           | Python + Django 5.2                                                 |
| Backend APIs      | Django REST Framework                                               |
| Database          | SQLite for local development; PostgreSQL for production             |
| Location database | PostGIS on PostgreSQL, when required                                |
| Authentication    | Django sessions + DRF Basic auth; token/JWT auth can be added later |
| Maps              | Google Maps Platform or Mapbox (not integrated yet)                 |
| API documentation | OpenAPI / Swagger (planned)                                         |
| Version control   | Git + GitHub                                                        |
| Testing           | Django test runner + Pytest (configured in `server/pytest.ini`)     |
| Deployment        | Static frontend hosting + Python app host with managed PostgreSQL   |

### Technology guidelines

Use Django as the primary backend framework.

Use Django REST Framework to create APIs for the website and future mobile applications.

Use React with Vite for the frontend. The current app is a single-page QR entry point, and Vite keeps the build simple and fast. Introduce server-side rendering or Next.js later only if public-page SEO or server-side rendering becomes a hard requirement.

Write frontend code in JavaScript/JSX and style it with SCSS. Keep the design tokens in `frontend/src/styles/_tokens.scss` rather than adding a utility CSS framework.

Use SQLite for zero-setup local development and PostgreSQL for production. Read database settings from environment variables so both backends work without code changes.

Do not add TypeScript, Tailwind, or another UI framework unless the project explicitly adopts it.

Do not introduce additional frameworks or services unless they provide a clear benefit.

---

# 4. User Roles and Permissions

The platform must support three main user roles.

## 4.1 Traveler

Travelers can:

- Register and log in.
- Browse destinations without necessarily creating an account.
- Search for places.
- Explore attractions by category.
- Filter destinations according to their preferences.
- View destination details, images, and location information.
- Generate personalized travel recommendations.
- Create travel itineraries.
- Save favorite places.
- View resort information.
- Manage their profile and travel preferences.

## 4.2 Resort Owner

Resort owners can:

- Register as a resort owner.
- Submit their resort for approval.
- Manage their resort profile.
- Add and edit resort descriptions.
- Upload resort images.
- Manage accommodation details.
- Add available activities and services.
- Add prices and relevant service information.
- Manage their resort's location.
- View and manage booking requests when booking functionality is implemented.
- Update their own listings.

Resort owners must only be able to manage the resorts assigned to their accounts.

They must not be able to modify another owner's resort or access the admin dashboard.

## 4.3 Platform Administrator

The administrator must have overall control of the platform.

Admin capabilities include:

- Manage traveler accounts.
- Manage resort owner accounts.
- Approve, reject, suspend, or deactivate resort listings.
- Manage destinations and attractions.
- Manage travel categories.
- Manage destination images and descriptions.
- Manage resort listings and services.
- Manage user-submitted content.
- View platform statistics.
- Manage platform settings.
- Review reported content.
- Control which listings are publicly visible.

Use role-based permissions to enforce these restrictions on the backend.

Hiding a button in the frontend is not sufficient security.

---

# 5. Main Platform Features

## 5.1 Destination Discovery

Create a destination discovery system where users can browse places to visit.

Each destination should contain:

- Destination name.
- Description.
- State and district.
- Latitude and longitude.
- Images.
- Categories.
- Recommended activities.
- Best time to visit, when known.
- Estimated visit duration, when known.
- Relevant travel information.
- Nearby attractions, where available.

The platform should support destinations in India initially, with the ability to add other countries later.

## 5.2 Travel Categories

Allow the administrator to create and manage travel categories.

Initial categories may include:

- Waterfalls
- Trekking
- Temples
- Beaches
- Hill stations
- Wildlife and nature
- Adventure activities
- Historical places
- Family attractions
- Lakes and viewpoints
- Resorts and stays

Categories must be stored in the database.

Do not hardcode the complete category list into the frontend.

Administrators should be able to add new categories without requiring code changes.

## 5.3 Personalized Travel Filters

Travelers should be able to select their preferences.

Example preferences:

- Age group or travel group.
- Travel interests.
- Destination type.
- Budget.
- Trip duration.
- Starting location.
- Preferred travel distance.
- Travel companions.
- Activity difficulty.
- Preferred accommodation type.

Possible travel groups include:

- Solo travelers.
- Couples.
- Families.
- Young adults.
- Teenagers accompanied by adults.
- Senior travelers.
- Groups of friends.

The user must select their preferences voluntarily.

Do not automatically infer a person's age or other personal characteristics.

The platform should use these selections to recommend appropriate destinations.

## 5.4 Travel Recommendation Engine

Build the first recommendation engine using Python and database queries.

The recommendation system should:

1. Receive the user's travel preferences.
2. Retrieve suitable destinations from the database.
3. Filter destinations by selected categories.
4. Consider the user's budget and trip duration.
5. Consider location and travel distance when available.
6. Rank the matching destinations.
7. Return the most relevant results.

The system should provide explanations for recommendations where possible.

Example:

"Recommended because you selected waterfalls, nature, and a two-day trip."

Start with a rule-based recommendation engine.

Do not build a complex machine-learning system in the initial version.

The architecture should allow future integration of AI-based recommendations.

## 5.5 Trip Planner

Allow users to create a travel itinerary.

The trip planner should support:

- Starting location.
- Selected destinations.
- Trip dates or duration.
- Travel preferences.
- Suggested daily itinerary.
- Estimated travel distances.
- Estimated travel times when reliable data is available.
- Accommodation suggestions.
- Saved itineraries.

Example:

A user selects a two-day trip from Mangaluru with waterfalls and trekking as interests.

The platform should identify matching destinations, organize them into a practical itinerary, and display the proposed route.

Do not invent travel distances or travel times.

Use a suitable routing provider when accurate route information is required.

The itinerary should be editable by the user.

## 5.6 Resort Listings

Resorts should have public listing pages containing:

- Resort name.
- Description.
- Location.
- Images.
- Contact information.
- Accommodation types.
- Services and facilities.
- Activities.
- Price information.
- Availability information, when implemented.

Only approved and published resorts should appear publicly.

Resort owners should be able to manage their own listings through their dashboard.

## 5.7 Maps and Location

The platform should support:

- Destination location maps.
- Resort location maps.
- Nearby attractions.
- Distance calculations.
- Route visualization.
- Starting-location-based discovery.

Use a map provider such as Google Maps Platform or Mapbox.

Keep map-provider integrations isolated in a dedicated service layer so that the provider can be changed later.

Do not expose private API keys in frontend code.

## 5.8 Search

Create a global search system that allows users to search for:

- Destinations.
- Attractions.
- Categories.
- Resorts.
- Activities.

Search should support relevant location and category filters.

---

# 6. Application Pages and Sections

## 6.1 Public Website

Required pages:

- Home
- Explore destinations
- Destination details
- Travel categories
- Personalized recommendations
- Trip planner
- Resort directory
- Resort details
- About
- Contact
- Login
- Registration

## 6.2 Traveler Dashboard

Required sections:

- Overview
- My profile
- My travel preferences
- Saved destinations
- My itineraries
- My bookings, when booking functionality is implemented
- Account settings

## 6.3 Resort Owner Dashboard

Required sections:

- Overview
- My resort
- Resort information
- Accommodation management
- Services and activities
- Images and media
- Pricing
- Booking management, when implemented
- Account settings

## 6.4 Admin Dashboard

Required sections:

- Dashboard overview
- User management
- Resort owner management
- Resort approval management
- Destination management
- Attraction management
- Category management
- Listing management
- Content management
- Reports and complaints
- Platform settings
- Analytics

The admin dashboard should use Django Admin as a starting point.

A custom admin interface can be introduced later if required.

---

# 7. Database Design

Use PostgreSQL in production and SQLite for local development. Keep models, queries, and migrations compatible with both.

The following are the primary database entities.

## Users

Stores account information and user roles.

Important fields:

- ID
- Name
- Email
- Password hash
- Role
- Account status
- Created date

## Traveler Profiles

Stores traveler-specific preferences.

Important fields:

- User ID
- Selected travel group
- Preferred categories
- Budget preferences
- Travel interests
- Preferred trip duration

## Destinations

Stores destination information.

Important fields:

- ID
- Name
- Description
- State
- District
- Latitude
- Longitude
- Status

## Categories

Stores travel categories.

Important fields:

- ID
- Name
- Description
- Status

## Destination Categories

Connects destinations to multiple categories.

A destination should be able to belong to more than one category.

## Attractions

Stores attractions and activities associated with destinations.

## Resorts

Stores resort listing information.

Important fields:

- ID
- Owner ID
- Name
- Description
- Location
- Contact information
- Approval status
- Publication status

## Resort Services

Stores accommodation types, facilities, and activities offered by resorts.

## Images

Stores references to uploaded images and their associated records.

Use external object storage or a suitable media storage service in production.

## Itineraries

Stores user-created travel plans.

Important fields:

- ID
- User ID
- Name
- Starting location
- Duration
- Budget
- Created date

## Itinerary Stops

Stores the destinations included in an itinerary and their order.

## Favorites

Stores destinations and resorts saved by travelers.

## Bookings

A future entity for reservations and booking management.

Do not implement real payment processing until the booking requirements and payment provider have been defined.

Use appropriate database relationships, indexes, and constraints.

---

# 8. Backend Architecture

Organize the Django project into separate applications.

Suggested structure:

```text
server/
├── config/
│   ├── settings.py
│   ├── urls.py
│   └── ...
├── apps/
│   ├── accounts/          # implemented: users, roles, registration, permissions
│   ├── destinations/      # planned
│   ├── categories/        # planned
│   ├── resorts/           # planned
│   ├── recommendations/   # planned
│   ├── itineraries/       # planned
│   ├── favorites/         # planned
│   └── bookings/          # planned
├── manage.py
├── pytest.ini
└── requirements.txt
```

Each application should contain its own models, serializers, views, URLs, permissions, and tests as appropriate. Tests currently live beside each app, for example `server/apps/accounts/tests.py`.

Keep business logic separate from API views.

Use serializers to validate incoming data.

Use permissions to enforce role-based access.

Use database transactions when an operation modifies multiple related records.

Avoid putting the entire backend into a single Django application or a single large file.

---

# 9. Frontend Architecture

Suggested structure:

```text
frontend/
├── src/
│   ├── components/    # Reusable UI pieces
│   ├── pages/         # One component per route
│   ├── hooks/         # History API routing and geolocation
│   ├── data/          # Local resort, place, and preference catalogue
│   ├── i18n/          # English, Kannada, and Hindi dictionaries
│   ├── lib/           # Itinerary engine, formatting, storage, QR helpers
│   ├── providers/     # App-wide settings such as locale and theme
│   └── styles/        # SCSS design system
├── public/
├── index.html
├── vite.config.js
└── package.json
```

Routing uses the browser History API through `frontend/src/hooks/useRoute.jsx`; there is no Next.js app router. Keep route handling and page components small as the app grows.

Use reusable components.

Keep API communication in a dedicated service layer when the frontend is connected to the backend.

Document API response and application data shapes with JSDoc comments and shared constants. Introduce TypeScript only if the project adopts a typed build step.

Use a responsive design that works well on mobile phones, tablets, and desktop computers.

The website should be easy to use for travelers who are not technically experienced.

---

# 10. API Requirements

Create REST APIs for the frontend.

Example endpoint structure:

```text
/api/v1/auth/
/api/v1/users/
/api/v1/destinations/
/api/v1/categories/
/api/v1/attractions/
/api/v1/resorts/
/api/v1/recommendations/
/api/v1/itineraries/
/api/v1/favorites/
/api/v1/bookings/
```

These are proposed endpoint groups, not a requirement to implement every endpoint immediately.

The APIs should support:

- Pagination.
- Search.
- Filtering.
- Sorting.
- Authentication.
- Permission checks.
- Input validation.
- Consistent error responses.

Generate API documentation using OpenAPI or Swagger.

---

# 11. Development Phases

Build the platform in manageable phases.

## Phase 1 — Project Foundation

- Set up the Vite + React frontend.
- Set up the Django backend.
- Configure database settings (SQLite locally, PostgreSQL for production).
- Establish frontend-backend communication.
- Configure environment variables.
- Create the initial database structure.
- Implement authentication and user roles.

## Phase 2 — Destination Management

- Create destination models.
- Create category models.
- Build destination APIs.
- Build admin destination management.
- Build destination listing pages.
- Build destination detail pages.
- Add search and category filters.

## Phase 3 — Resort Management

- Create resort models.
- Build resort owner registration.
- Build resort submission and approval.
- Build resort owner dashboard.
- Build resort listing management.
- Build resort services and accommodation management.

## Phase 4 — Personalized Travel Discovery

- Create traveler preference models.
- Build the preference selection interface.
- Implement the rule-based recommendation engine.
- Build the personalized results page.
- Implement budget and trip-duration filters.

## Phase 5 — Trip Planner

- Build itinerary creation.
- Add destination selection.
- Add itinerary editing.
- Integrate maps.
- Add route information.
- Build saved itineraries.

## Phase 6 — Advanced Features

- Booking system.
- Payment integration.
- Notifications.
- Ratings and reviews.
- Advanced AI recommendations.
- Android and iOS applications.
- Advanced analytics.

Complete and test each phase before proceeding to the next.

---

# 12. Security Requirements

Security must be implemented from the beginning.

The application must:

- Store passwords using secure password hashing.
- Enforce authentication for protected APIs.
- Enforce role-based access control.
- Prevent resort owners from modifying other owners' data.
- Validate all incoming data.
- Protect against unauthorized access.
- Keep secrets in environment variables.
- Use HTTPS in production.
- Avoid exposing sensitive user information.
- Apply appropriate upload validation and file size limits.
- Use secure authentication and session management.

Do not trust role information sent by the frontend.

The backend must determine the authenticated user's permissions.

---

# 13. Testing Requirements

Write tests for important functionality.

At minimum, test:

- User registration.
- Login and authentication.
- Role-based permissions.
- Destination creation and editing.
- Category filtering.
- Resort owner permissions.
- Resort approval.
- Recommendation filtering.
- Itinerary creation.
- Unauthorized access attempts.

Test both successful and unsuccessful scenarios.

Do not consider a feature complete just because its page is visible.

A feature is complete when its frontend, backend, database operations, validation, and permissions work correctly.

---

# 14. Instructions for the AI Coding Agent

You are an AI software development agent responsible for building the Travel Guide Platform.

Your responsibility is to implement the application according to this README.

Follow these instructions.

## Before writing code

1. Inspect the existing project files.
2. Identify whether the project already has a frontend, backend, database, or existing implementation.
3. Read the existing README and configuration files.
4. Identify missing functionality.
5. Prepare a clear implementation plan.
6. Do not overwrite working code without understanding its purpose.

## During development

- Use Python and Django REST Framework for the backend.
- Use React 19, Vite, and JavaScript/JSX for the frontend.
- Use SCSS for styling and keep the existing design-system tokens.
- Use SQLite locally and PostgreSQL for production, configured through environment variables.
- Follow the project architecture described in this README.
- Build reusable components.
- Keep business logic separate from presentation.
- Use proper database relationships.
- Implement role-based permissions.
- Write tests for important functionality.
- Use environment variables for secrets.
- Maintain readable and maintainable code.
- Keep API documentation updated.
- Avoid unnecessary dependencies.
- Avoid hardcoding data that should be managed through the database.

## When requirements are unclear

Do not invent major business requirements.

Make sensible technical decisions when the decision is low-risk.

Document assumptions.

Ask for clarification before implementing important features that involve payments, booking policies, legal requirements, or irreversible changes.

## Development workflow

For each development phase:

1. Explain what will be implemented.
2. Identify the files that need to be created or modified.
3. Implement the backend functionality.
4. Implement the frontend functionality.
5. Connect the frontend to the backend.
6. Add database migrations.
7. Write and run relevant tests.
8. Fix errors.
9. Update the documentation.
10. Explain how to run and verify the completed functionality.

Do not generate the entire application in one uncontrolled code-generation step.

Build incrementally and verify each major feature.

---

# 15. Initial MVP Requirements

The first working version should focus on the following:

- User registration and login.
- Traveler, resort owner, and administrator roles.
- Admin destination management.
- Admin category management.
- Destination browsing.
- Search and category filters.
- Destination detail pages.
- Resort listings.
- Resort owner dashboard.
- Resort approval workflow.
- Basic personalized travel recommendations.
- Responsive mobile-friendly website.

Do not prioritize advanced AI, payments, complex booking workflows, or a separate mobile application in the first release.

The initial version should be a reliable, working travel discovery platform.

---

# 16. Definition of Success

The initial project is successful when:

1. A traveler can browse and discover destinations.
2. A traveler can select preferences and receive relevant recommendations.
3. A traveler can create a basic travel itinerary.
4. A resort owner can submit and manage their own resort.
5. An administrator can approve and manage resort listings.
6. An administrator can manage destinations and categories.
7. Users cannot access functionality outside their permissions.
8. The frontend and backend work together correctly.
9. The application works on mobile and desktop.
10. The project can be deployed using documented instructions.

---

# 17. First Task for the AI Agent

Start by analyzing the existing project.

If the project is empty, create the initial application structure.

Implement Phase 1 only:

- Set up the Django backend.
- Set up the Vite + React frontend.
- Configure the database (SQLite locally, PostgreSQL for production).
- Configure environment variables.
- Implement the initial user model and roles.
- Implement authentication.
- Create the initial database migrations.
- Configure API communication.
- Add basic tests.
- Document how to run the application locally.

After completing Phase 1, report:

- What was created.
- Which technologies were used.
- How the application is structured.
- How to install dependencies.
- How to configure the database.
- How to start the frontend and backend.
- Which tests were executed.
- Any remaining issues.

Do not proceed to the next phase until the initial foundation is working correctly.

---

**Project direction:** Build a practical, scalable travel discovery and resort management platform, starting with a reliable web application and expanding into advanced trip planning, bookings, and mobile applications over time.

# QR-Based Resort Travel Guide

## Core Requirement

The platform must work without requiring travelers to install any mobile application.

Travelers should be able to scan a QR code using their phone's native camera or Google Lens and open the travel guide directly in their mobile browser.

The platform must be mobile-friendly and accessible through a standard HTTPS website URL.

## QR Code Workflow

1. The administrator creates or approves a resort.
2. The system generates a unique QR code for that resort.
3. The resort owner or administrator downloads and prints the QR code.
4. The QR code is displayed at the resort.
5. A guest scans the QR code using their phone.
6. The guest opens the website in their browser.
7. The website identifies the resort from the URL.
8. The platform displays the appropriate resort-specific travel guide.

## QR Code Management

Add a QR code management section to the admin dashboard.

The administrator should be able to:

- Generate a QR code for a resort.
- View the associated website URL.
- Download the QR code as a PNG or SVG file.
- Print the QR code.
- Regenerate the QR code when required.
- Deactivate a QR code if necessary.

Resort owners should be able to access and download their own resort's QR code from their dashboard.

Resort owners must not be able to access another resort's QR code management.

## URL Structure

Use a route structure similar to:

`https://yourdomain.com/r/{resort-slug}`

Example:

`https://yourdomain.com/r/coorg-nature-resort`

The QR code should contain the complete HTTPS URL.

The website should identify the resort using its unique slug or identifier and retrieve the relevant information from the database.

Do not hardcode resort information into the QR code itself.

## Guest Experience

The resort travel guide must:

- Open in a mobile browser.
- Work without installing an application.
- Allow guests to browse without creating an account.
- Display the correct resort information.
- Display nearby attractions and travel categories.
- Provide access to activities, services, and trip planning.
- Allow guests to explore destinations and create itineraries.

Registration should only be required for features that genuinely need an account.

## Technical Requirements

Use Python and Django REST Framework to manage resort information and QR code generation.

Use the Python `qrcode` library to generate QR code images.

Use React + Vite to create the mobile-friendly resort travel guide page.

Store resort information and QR code metadata in the configured relational database (SQLite locally, PostgreSQL in production).

The QR code should contain a stable website URL, not the entire resort information.

The generated QR code must remain valid when the resort owner updates the resort's information.

Use HTTPS in production.

Do not expose private administrative information or authentication tokens in public QR codes.

## QR Code Testing

Before marking the feature complete, test the QR code using:

- Android camera.
- Google Lens.
- iPhone camera, when available.
- Directly opening the QR code URL in a mobile browser.

Verify that the correct resort page opens and that the guest can use the travel guide without installing an application.

## Important Architecture Decision

The QR code is the entry point to the website, not a separate mobile application.

The platform should use one shared website and backend for all resorts.

Each resort should have its own unique QR code and resort-specific travel guide page.
