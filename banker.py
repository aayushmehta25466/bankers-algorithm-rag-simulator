def calculate_need(max_matrix, allocation_matrix):
    n = len(max_matrix)      # number of processes
    m = len(max_matrix[0])   # number of resources
    need = [[0 for _ in range(m)] for _ in range(n)]
    
    for i in range(n):
        for j in range(m):
            need[i][j] = max_matrix[i][j] - allocation_matrix[i][j]
            
    return need


def is_safe(available, max_matrix, allocation_matrix):
    n = len(max_matrix)
    m = len(max_matrix[0])
    
    need = calculate_need(max_matrix, allocation_matrix)
    
    work = available[:]          # copy of available resources
    finish = [False] * n         # all processes not finished yet
    safe_sequence = []
    
    # We loop up to n times because in the worst-case scenario, 
    # only one process finishes per full pass.
    for _ in range(n):
        found = False
        for i in range(n):
            if not finish[i]:    # if process not finished
                # Check if Need[i] <= Work
                if all(need[i][j] <= work[j] for j in range(m)):
                    # Process can finish! 
                    # Reclaim its allocated resources back to work
                    for j in range(m):
                        work[j] += allocation_matrix[i][j]
                    
                    finish[i] = True
                    safe_sequence.append(i)
                    found = True
                    # Break out of the inner loop to restart scanning with updated work resources
                    break
        
        # FIX: This check MUST be outside the inner loop but inside the outer loop.
        # If we scanned all unfinished processes and couldn't find a single one 
        # that can execute, a deadlock state or unsafe state is detected.
        if not found:
            break
            
    # If all processes finished successfully
    if len(safe_sequence) == n:
        return True, safe_sequence
    else:
        return False, []


def resource_request(process_id, request, available, max_matrix, allocation_matrix):
    """
    Check if a request by a process can be granted safely.
    Always returns 4 values for compatibility with main.py
    """
    m = len(max_matrix[0])
    
    # Step 1: Check if request <= Need
    need = calculate_need(max_matrix, allocation_matrix)
    if any(request[j] > need[process_id][j] for j in range(m)):
        return False, "Request exceeds Need", None, None
        
    # Step 2: Check if request <= Available
    if any(request[j] > available[j] for j in range(m)):
        return False, "Resources not available currently", None, None
        
    # Step 3: Pretend to allocate and check safety
    available_temp = [available[j] - request[j] for j in range(m)]
    allocation_temp = [row[:] for row in allocation_matrix]
    for j in range(m):
        allocation_temp[process_id][j] += request[j]
        
    # Check if this simulated state is safe
    safe, _ = is_safe(available_temp, max_matrix, allocation_temp)
    
    if safe:
        return True, "Request can be granted safely", available_temp, allocation_temp
    else:
        return False, "Request would lead to unsafe state", None, None