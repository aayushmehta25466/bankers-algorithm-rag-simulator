from utils import take_input
from banker import is_safe, resource_request

def main():
    print("=== Deadlock Avoidance Simulator using Banker's Algorithm ===\n")
    
    # Initial input
    available, maximum, allocation = take_input()
    
    while True:
        print("\n" + "="*50)
        print("MENU")
        print("1. Check System Safety")
        print("2. Make Resource Request")
        print("3. Enter New Input")
        print("4. Exit")
        print("="*50)
        
        choice = input("Enter your choice (1-4): ").strip()
        
        if choice == "1":
            safe, seq = is_safe(available, maximum, allocation)
            print("\n=== SAFETY CHECK RESULT ===")
            print("System is SAFE:" if safe else "System is UNSAFE:", safe)
            if safe:
                print("Safe Sequence:", ["P" + str(p) for p in seq])
                
        elif choice == "2":
            try:
                p = int(input("Enter Process ID (e.g. 0, 1, 2...): "))
                print("Enter Request vector (space separated):")
                request = list(map(int, input().split()))
                
                # Call resource_request
                result = resource_request(p, request, available, maximum, allocation)
                
                # Handle different return lengths
                if len(result) == 4:
                    success, message, new_available, new_allocation = result
                else:
                    success, message = result
                    new_available = None
                    new_allocation = None
                
                print("\n=== REQUEST RESULT ===")
                print(message)
                
                if success and new_available is not None:
                    available = new_available
                    allocation = new_allocation
                    print("State has been updated successfully!")
                    
            except Exception as e:
                print("Invalid input or error!", str(e))
                
        elif choice == "3":
            available, maximum, allocation = take_input()
            
        elif choice == "4":
            print("Thank you for using the simulator!")
            break
            
        else:
            print("Invalid choice! Please try again.")

if __name__ == "__main__":
    main()