def take_input():
    print("=== Banker's Algorithm Input System ===\n")
    
    n = int(input("Enter number of Processes: "))
    m = int(input("Enter number of Resources: "))
    
    # Allocation Matrix
    print(f"\nEnter Allocation Matrix ({n} processes x {m} resources):")
    allocation = []
    for i in range(n):
        while True:
            try:
                row = list(map(int, input(f"Allocation P{i}: ").split()))
                if len(row) == m:
                    allocation.append(row)
                    break
                else:
                    print(f"Error: Please enter exactly {m} numbers.")
            except:
                print("Error: Please enter numbers only.")
    
    # Maximum Matrix
    print(f"\nEnter Maximum Matrix ({n} processes x {m} resources):")
    maximum = []
    for i in range(n):
        while True:
            try:
                row = list(map(int, input(f"Maximum P{i}: ").split()))
                if len(row) == m:
                    maximum.append(row)
                    break
                else:
                    print(f"Error: Please enter exactly {m} numbers.")
            except:
                print("Error: Please enter numbers only.")
    
    # Available
    while True:
        try:
            print(f"\nEnter Available Resources ({m} numbers):")
            available = list(map(int, input().split()))
            if len(available) == m:
                break
            else:
                print(f"Error: Please enter exactly {m} numbers.")
        except:
            print("Error: Please enter numbers only.")
    
    return available, maximum, allocation