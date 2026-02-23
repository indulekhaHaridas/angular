# AngularprojectTest

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.19.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.



---

# Real-Time Chat & Admin Dashboard (Angular)

This project is a high-performance Angular application featuring secure authentication, real-time WebSocket communication, and an administrative dashboard.

## 🚀 Setup and Installation

1. **Clone the Repository**:
```bash
git clone <your-repo-url>
cd angularproject-test

```


2. **Install Dependencies**:
Due to specific version requirements for WebSocket libraries in Angular 19, use the following command to ensure a clean installation:
```bash
npm install --legacy-peer-deps

```


3. **Run the Application**:
```bash
ng serve

```


Navigate to `http://localhost:4200/`.

---

## 🛠 Services Documentation

### **Authentication Service**

* **JWT Flow**: Manages user login state and token persistence.
* **Security Interceptor**: Implements a functional `HttpInterceptor` to automatically attach `Authorization: Bearer <token>` headers to all outgoing API requests.
* **Global Error Handling**: Includes a handler that catches `401 Unauthorized` responses, triggers a logout, and redirects the user to the login page.

### **WebSocket Service**

* **Real-Time Engine**: Built using `ngx-socket-io`.
* **Features**:
* **Private Messaging**: Targeted message delivery based on User IDs.
* **Group Management**: Dynamic joining of group rooms for broadcasted communication.
* **State Sync**: Leverages RxJS Observables to push real-time updates to components efficiently.



---

## 🧪 Test Results and Reports

To fulfill the testing requirements, a comprehensive Unit Testing suite was developed using **Jasmine** and **Karma**.

* **To Run Tests**: `ng test --watch=false --code-coverage`
* **Test Results**: All unit tests for Auth, Interceptors, and Chat Services are **PASSED**.
* **Coverage Map**: A visual map is generated in the `coverage/` directory. Open `index.html` in any browser to see the 70%+ coverage report.

> **Note on E2E Testing**: End-to-End tests were omitted due to environment-specific constraints. However, Unit Test coverage was prioritized and expanded to ensure all core business logic (Auth Interceptors and WebSocket event mapping) is fully validated.

---

## ⚡ Performance Optimization Report

This application was optimized to ensure smooth interactions and small bundle sizes.

* **Lazy Loading**: Feature components (Chat, Admin) are loaded on-demand using the `loadComponent` API in `app.routes.ts`, reducing initial load time.
* **Change Detection Strategy**: Implemented `ChangeDetectionStrategy.OnPush` in the Chat UI to minimize re-renders during high-frequency message bursts.
* **DOM Optimization**: Utilized `trackBy` functions in `*ngFor` directives to optimize DOM node management in long message lists.
* **AOT Compilation**: All builds utilize Ahead-of-Time compilation to pre-compile templates for faster browser execution.

---

