# GoaBusPoint architecture

React UI → REST/JSON → Express routes/controllers → MySQL models → MySQL database.

Google Maps is a presentation/location service. The app's local aliases and verified boarding-point knowledge live in the GoaBusPoint database.

Pattern: MVC-style backend separation:
- Model: SQL access and data retrieval
- Controller: request validation and response logic
- Routes: endpoint definitions
- View: React frontend

Storage: centralised relational MySQL database for this student prototype. Distributed storage and microservices are unnecessary for the initial scope.
