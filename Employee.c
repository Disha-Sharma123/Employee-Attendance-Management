
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

#define SIZE 10

#define EMPTY -1
#define DELETED -2

struct Employee {
    int id;
    char name[50];
    struct Employee *next;
};

int hashTable[SIZE];
struct Employee *head = NULL;

// Initialize hash table
void initialize() {
    int i;
    for (i = 0; i < SIZE; i++) {
        hashTable[i] = EMPTY;
    }
}

// Hash function
int hashFunction(int id) {
    return id % SIZE;
}

// Insert employee into linked list
void insertLinkedList(int id, char name[]) {
    struct Employee *newNode;
    newNode = (struct Employee *)malloc(sizeof(struct Employee));

    newNode->id = id;

    int i = 0;
    while (name[i] != '\0' && i < 49) {
        newNode->name[i] = name[i];
        i++;
    }
    newNode->name[i] = '\0';

    newNode->next = NULL;

    if (head == NULL) {
        head = newNode;
    } else {
        struct Employee *temp = head;

        while (temp->next != NULL) {
            temp = temp->next;
        }

        temp->next = newNode;
    }
}

// Insert using Linear Probing
void insertEmployee() {
    int id, index, i;
    char name[50];

    printf("Enter Employee ID: ");
    scanf("%d", &id);

    // Check duplicate
    index = hashFunction(id);

    for (i = 0; i < SIZE; i++) {
        int pos = (index + i) % SIZE;

        if (hashTable[pos] == id) {
            printf("Employee ID already exists!\n");
            return;
        }
    }

    printf("Enter Employee Name: ");
    scanf(" %49[^\n]", name);

    clock_t start = clock();

    int inserted = 0;

    for (i = 0; i < SIZE; i++) {
        int pos = (index + i) % SIZE;

        if (hashTable[pos] == EMPTY ||
            hashTable[pos] == DELETED) {

            hashTable[pos] = id;
            insertLinkedList(id, name);
            inserted = 1;
            break;
        }
    }

    clock_t end = clock();

    if (inserted) {
        double seconds = (double)(end - start) / CLOCKS_PER_SEC;

        printf("\nEmployee inserted successfully!\n");
        printf("Hash Index: %d\n", pos);
        printf("Execution Time: %.6f seconds\n", seconds);
        printf("Execution Time: %.3f milliseconds\n", seconds * 1000);
    } else {
        printf("Hash table is full!\n");
    }
}

// Search employee
void searchEmployee() {
    int id, index, i;

    printf("Enter Employee ID to search: ");
    scanf("%d", &id);

    clock_t start = clock();

    index = hashFunction(id);

    int found = 0;

    for (i = 0; i < SIZE; i++) {
        int pos = (index + i) % SIZE;

        if (hashTable[pos] == EMPTY) {
            break;
        }

        if (hashTable[pos] == id) {
            found = 1;
            break;
        }
    }

    clock_t end = clock();

    double seconds = (double)(end - start) / CLOCKS_PER_SEC;

    if (found) {
        printf("Employee found at index %d\n", pos);
    } else {
        printf("Employee not found!\n");
    }

    printf("Execution Time: %.6f seconds\n", seconds);
    printf("Execution Time: %.3f milliseconds\n", seconds * 1000);
}

// Delete employee
void deleteEmployee() {
    int id, index, i;

    printf("Enter Employee ID to delete: ");
    scanf("%d", &id);

    clock_t start = clock();

    index = hashFunction(id);

    int found = 0;

    for (i = 0; i < SIZE; i++) {
        int pos = (index + i) % SIZE;

        if (hashTable[pos] == EMPTY) {
            break;
        }

        if (hashTable[pos] == id) {
            hashTable[pos] = DELETED;
            found = 1;
            break;
        }
    }

    if (found) {
        struct Employee *temp = head;
        struct Employee *prev = NULL;

        while (temp != NULL) {
            if (temp->id == id) {
                if (prev == NULL) {
                    head = temp->next;
                } else {
                    prev->next = temp->next;
                }

                free(temp);
                break;
            }

            prev = temp;
            temp = temp->next;
        }
    }

    clock_t end = clock();

    double seconds = (double)(end - start) / CLOCKS_PER_SEC;

    if (found) {
        printf("Employee deleted successfully!\n");
    } else {
        printf("Employee not found!\n");
    }

    printf("Execution Time: %.6f seconds\n", seconds);
    printf("Execution Time: %.3f milliseconds\n", seconds * 1000);
}

// Display hash table
void displayHashTable() {
    int i;

    printf("\n------ LINEAR PROBING HASH TABLE ------\n");
    printf("Index\tEmployee ID\n");

    for (i = 0; i < SIZE; i++) {
        printf("%d\t", i);

        if (hashTable[i] == EMPTY) {
            printf("EMPTY\n");
        } else if (hashTable[i] == DELETED) {
            printf("DELETED\n");
        } else {
            printf("%d\n", hashTable[i]);
        }
    }
}

// Display linked list
void displayLinkedList() {
    struct Employee *temp = head;

    printf("\n------ EMPLOYEE LINKED LIST ------\n");

    if (temp == NULL) {
        printf("Linked list is empty!\n");
        return;
    }

    while (temp != NULL) {
        printf("[ID: %d | Name: %s] -> ",
               temp->id, temp->name);

        temp = temp->next;
    }

    printf("NULL\n");
}

// Main menu
int main() {
    int choice;

    initialize();

    do {
        printf("\n===== EMPLOYEE ATTENDANCE SYSTEM =====\n");
        printf("1. Insert Employee\n");
        printf("2. Search Employee\n");
        printf("3. Delete Employee\n");
        printf("4. Display Hash Table\n");
        printf("5. Display Linked List\n");
        printf("6. Exit\n");

        printf("Enter your choice: ");
        scanf("%d", &choice);

        switch (choice) {
            case 1:
                insertEmployee();
                break;

            case 2:
                searchEmployee();
                break;

            case 3:
                deleteEmployee();
                break;

            case 4:
                displayHashTable();
                break;

            case 5:
                displayLinkedList();
                break;

            case 6:
                printf("Exiting program...\n");
                break;

            default:
                printf("Invalid choice! Try again.\n");
        }

    } while (choice != 6);

    return 0;
}
