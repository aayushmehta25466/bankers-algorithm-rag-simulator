from banker import calculate_need, is_safe, resource_request

def test_all():
    print("=== Testing Banker's Algorithm ===\n")
    
    # Test Data
    available = [3, 3, 2]
    allocation = [
        [0, 1, 0],
        [2, 0, 0],
        [3, 0, 2],
        [2, 1, 1],
        [0, 0, 2]
    ]
    maximum = [
        [7, 5, 3],
        [3, 2, 2],
        [9, 0, 2],
        [2, 2, 2],
        [4, 3, 3]
    ]
    
    # Test 1: Need Matrix
    print("1. Need Matrix:")
    need = calculate_need(maximum, allocation)
    for row in need:
        print(row)
    
    # Test 2: Safety Algorithm
    print("\n2. Safety Check:")
    safe, seq = is_safe(available, maximum, allocation)
    print("Is Safe:", safe)
    if safe:
        print("Safe Sequence:", ["P"+str(p) for p in seq])
    
    # Test 3: Resource Request (Should succeed)
    print("\n3. Resource Request Test (Process 1, Request 1 0 1):")
    success, msg, new_av, new_all = resource_request(1, [1,0,1], available, maximum, allocation)
    print("Success:", success)
    print("Message:", msg)
    
    if success:
        print("New Available:", new_av)
    
    print("\n=== All Tests Completed ===")

if __name__ == "__main__":
    test_all()