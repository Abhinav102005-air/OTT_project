#include <iostream>
#include <cstdio>
#include <cstring>
using namespace std;

class OTT {
protected:
    char name[20];
public:
    OTT(const char n[]) {
        strcpy(name, n);
    }

    virtual void showPlans() = 0;

    char* getName() {
        return name;
    }
};

class Netflix : public OTT {
public:
    Netflix() : OTT("Netflix") {}
    void showPlans() {
        cout << "\nNetflix Plans:\n";
        cout << "1. Basic\n2. Standard\n3. Premium\n";
    }
};

class Prime : public OTT {
public:
    Prime() : OTT("Prime") {}
    void showPlans() {
        cout << "\nPrime Plans:\n";
        cout << "1. Monthly\n2. Yearly\n";
    }
};

class Hotstar : public OTT {
public:
    Hotstar() : OTT("Hotstar") {}
    void showPlans() {
        cout << "\nHotstar Plans:\n";
        cout << "1. Mobile\n2. Super\n3. Premium\n";
    }
};

class User {
    char username[50], password[50];

public:
    void registerUser() {
        cout << "Enter username: ";
        cin >> username;
        cout << "Enter password: ";
        cin >> password;

        FILE *fp = fopen("users.txt", "a");
        if (fp == NULL) {
            cout << "Error opening users file\n";
            return;
        }

        char data[120];
        sprintf(data, "%s %s\n", username, password);
        fputs(data, fp);
        fclose(fp);

        cout << "Registration successful\n";
    }

    bool loginUser(char loggedUser[]) {
        char uname[50], pass[50];
        char line[120];

        cout << "Enter username: ";
        cin >> uname;
        cout << "Enter password: ";
        cin >> pass;

        FILE *fp = fopen("users.txt", "r");
        if (fp == NULL) {
            cout << "No user file found\n";
            return false;
        }

        while (fgets(line, sizeof(line), fp)) {
            char fileUser[50], filePass[50];
            sscanf(line, "%s %s", fileUser, filePass);

            if (strcmp(uname, fileUser) == 0 && strcmp(pass, filePass) == 0) {
                strcpy(loggedUser, uname);
                fclose(fp);
                cout << "Login successful\n";
                return true;
            }
        }

        fclose(fp);
        cout << "Invalid username or password\n";
        return false;
    }
};

class Subscription {
public:
    void saveSubscription(char user[], char ott[], char plan[]) {
        FILE *fp = fopen("subscriptions.txt", "a");
        if (fp == NULL) {
            cout << "Error opening subscriptions file\n";
            return;
        }

        char data[150];
        sprintf(data, "%s | %s | %s\n", user, ott, plan);
        fputs(data, fp);
        fclose(fp);

        cout << "Subscription saved successfully\n";
    }

    void viewSubscriptions(char user[]) {
        FILE *fp = fopen("subscriptions.txt", "r");
        char line[150];
        bool found = false;

        if (fp == NULL) {
            cout << "No subscription file found\n";
            return;
        }

        cout << "\nYour Subscriptions:\n";
        while (fgets(line, sizeof(line), fp)) {
            if (strstr(line, user) == line) {
                cout << line;
                found = true;
            }
        }

        if (!found) {
            cout << "No subscriptions found\n";
        }

        fclose(fp);
    }
};

int getNumber() {
    int x;
    cin >> x;

    while (cin.fail()) {
        cin.clear();
        cin.ignore(1000, '\n');
        cout << "Invalid input. Please enter a number: ";
        cin >> x;
    }

    return x;
}

int main() {
    User u;
    Subscription s;
    int choice, ch, planChoice;
    char loggedUser[50];
    char plan[30];

    do {
        cout << "\n--- OTT SYSTEM ---\n";
        cout << "1. Register\n2. Login\n3. Exit\n";
        cout << "Enter choice: ";
        choice = getNumber();

        switch (choice) {
        case 1:
            u.registerUser();
            break;

        case 2:
            if (u.loginUser(loggedUser)) {
                do {
                    cout << "\n--- Welcome " << loggedUser << " ---\n";
                    cout << "1. Netflix\n2. Prime\n3. Hotstar\n4. View Subscriptions\n5. Logout\n";
                    cout << "Enter choice: ";
                    ch = getNumber();

                    OTT *platform = NULL;

                    if (ch == 1) {
                        platform = new Netflix();
                    }
                    else if (ch == 2) {
                        platform = new Prime();
                    }
                    else if (ch == 3) {
                        platform = new Hotstar();
                    }
                    else if (ch == 4) {
                        s.viewSubscriptions(loggedUser);
                    }
                    else if (ch == 5) {
                        cout << "Logged out successfully\n";
                    }
                    else {
                        cout << "Error: Invalid OTT menu choice\n";
                    }

                    if (platform != NULL) {
                        platform->showPlans();
                        cout << "Choose plan number: ";
                        planChoice = getNumber();

                        bool validPlan = true;

                        if (strcmp(platform->getName(), "Netflix") == 0) {
                            if (planChoice == 1) strcpy(plan, "Basic");
                            else if (planChoice == 2) strcpy(plan, "Standard");
                            else if (planChoice == 3) strcpy(plan, "Premium");
                            else validPlan = false;
                        }
                        else if (strcmp(platform->getName(), "Prime") == 0) {
                            if (planChoice == 1) strcpy(plan, "Monthly");
                            else if (planChoice == 2) strcpy(plan, "Yearly");
                            else validPlan = false;
                        }
                        else if (strcmp(platform->getName(), "Hotstar") == 0) {
                            if (planChoice == 1) strcpy(plan, "Mobile");
                            else if (planChoice == 2) strcpy(plan, "Super");
                            else if (planChoice == 3) strcpy(plan, "Premium");
                            else validPlan = false;
                        }

                        if (validPlan) {
                            s.saveSubscription(loggedUser, platform->getName(), plan);
                        } else {
                            cout << "Error: Invalid plan choice\n";
                        }

                        delete platform;
                    }

                } while (ch != 5);
            }
            break;

        case 3:
            cout << "Exiting program...\n";
            break;

        default:
            cout << "Error: Invalid main menu choice\n";
        }

    } while (choice != 3);

    return 0;
}
