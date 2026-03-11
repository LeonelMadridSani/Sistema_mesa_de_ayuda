import requests
import json

print("\n=== PRUEBA DE ENDPOINT /api/usuarios/tecnicos/ ===\n")

# Primero hacer login para obtener un token
login_url = "http://localhost:8000/api/auth/login/"
tecnicos_url = "http://localhost:8000/api/usuarios/tecnicos/"

# Usar credenciales de admin
credentials = {
    "email": "admin@test.com",
    "password": "admin123"
}

try:
    # 1. Login
    print("1️⃣ Haciendo login...")
    login_response = requests.post(login_url, json=credentials)
    
    if login_response.status_code == 200:
        login_data = login_response.json()
        token = login_data.get('access')
        print(f"✅ Login exitoso")
        print(f"   Token obtenido: {token[:50]}...")
        
        # 2. Obtener técnicos
        print("\n2️⃣ Consultando técnicos...")
        headers = {
            "Authorization": f"Bearer {token}"
        }
        tecnicos_response = requests.get(tecnicos_url, headers=headers)
        
        print(f"   Status code: {tecnicos_response.status_code}")
        
        if tecnicos_response.status_code == 200:
            tecnicos_data = tecnicos_response.json()
            print(f"✅ Técnicos obtenidos exitosamente")
            print(f"\n📊 Respuesta JSON:")
            print(json.dumps(tecnicos_data, indent=2, ensure_ascii=False))
        else:
            print(f"❌ Error al obtener técnicos")
            print(f"   Respuesta: {tecnicos_response.text}")
    else:
        print(f"❌ Error en login")
        print(f"   Status: {login_response.status_code}")
        print(f"   Respuesta: {login_response.text}")

except Exception as e:
    print(f"❌ Error: {str(e)}")
    import traceback
    traceback.print_exc()
