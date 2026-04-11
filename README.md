# OTT Subscription Management System (C++)

# Overview
The OTT Subscription Management System is a console-based application developed in C++ that allows users to manage subscriptions for popular OTT platforms like Netflix, Prime, and Hotstar.
It uses Object-Oriented Programming (OOP) concepts and file handling to store and retrieve user data.

#  Features
-  User Registration & Login
-  Multiple OTT Platforms (Netflix, Prime, Hotstar)
- View Available Plans
- Save Subscription Details
-  View Saved Subscriptions
-  Input Validation for better user experience

# Technologies Used
- **Language**: C++
- **Concepts**:
  - Object-Oriented Programming (OOP)
  - File Handling
  - Dynamic Memory Allocation
- **Libraries**:
  - `<iostream>`
  - `<cstdio>`
  - `<cstring>`

## OOP Concepts Implemented
- **Abstraction**: Abstract class `OTT` with pure virtual function.
- **Inheritance**: `Netflix`, `Prime`, and `Hotstar` inherit from `OTT`.
- **Polymorphism**: `showPlans()` behaves differently for each platform.
- **Encapsulation**: Data and methods are grouped into classes.

## How It Works
1. User registers with username and password.
2. User logs in using stored credentials.
3. Selects an OTT platform.
4. Chooses a subscription plan.
5. Subscription is saved in a file.
6. User can view their subscription.
