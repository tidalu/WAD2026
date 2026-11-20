# Exdpoint list

- POST   
    - /api/auth/register    
        - guest        
            - create staff account
- POST   
    - /api/auth/login                   
        - guest        
            - get token
- GET    
    - /api/me
        - any user     
            - own profile
- GET    
    - /api/devices               
        - any user     
            - list with filters
- POST   
    - /api/devices               
        * tech 
        * admin
            - create device
- PATCH  
    - /api/fault-reports/:id/status
        - tech 
        - admin
            - workflow transition