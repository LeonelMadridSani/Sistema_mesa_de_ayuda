import requests
import json

print("\n=== PRUEBA DE ACTUALIZACIÓN DE PERFIL ===\n")

# URLs
login_url = "http://localhost:8000/api/auth/login/"
perfil_url = "http://localhost:8000/api/usuarios/me/"

# Credenciales de leo123
credentials = {
    "email": "leo.madrid@gmail.com",
    "password": "leo123"
}

# Intentar también con admin para verificar el endpoint
credentials_admin = {
    "email": "admin@test.com",
    "password": "admin123"
}

# Datos a actualizar
datos_actualizacion = {
    "first_name": "LEONEL",
    "last_name": "MADRID",
    "telefono": "963557583",
    "departamento": "Ventas"
}

try:
    # 1. Login  (intentar con leo123 primero, luego admin)
    print("1️⃣ Haciendo login con leo123...")
    login_response = requests.post(login_url, json=credentials)
    
    if login_response.status_code != 200:
        print(f"   Leo123 falló ({login_response.status_code}), probando con admin...")
        login_response = requests.post(login_url, json=credentials_admin)
        print(f"   Admin login status: {login_response.status_code}")
    
    if login_response.status_code == 200:
        login_data = login_response.json()
        token = login_data.get('access')
        print(f"✅ Login exitoso")
        print(f"   Usuario: {login_data['user']['username']}")
        
        # 2. Obtener perfil actual
        print("\n2️⃣ Obteniendo perfil actual...")
        headers = {"Authorization": f"Bearer {token}"}
        get_response = requests.get(perfil_url, headers=headers)
        
        if get_response.status_code == 200:
            perfil_actual = get_response.json()
            print(f"✅ Perfil actual obtenido")
            print(f"   Nombre: {perfil_actual.get('first_name', 'N/A')}")
            print(f"   Apellido: {perfil_actual.get('last_name', 'N/A')}")
            print(f"   Teléfono: {perfil_actual.get('telefono', 'N/A')}")
            print(f"   Departamento: {perfil_actual.get('departamento', 'N/A')}")
        
        # 3. Actualizar perfil
        print("\n3️⃣ Actualizando perfil...")
        print(f"   Datos a enviar: {json.dumps(datos_actualizacion, indent=2)}")
        
        patch_response = requests.patch(
            perfil_url,
            json=datos_actualizacion,
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
        )
        
        print(f"\n   Status code: {patch_response.status_code}")
        
        if patch_response.status_code == 200:
            perfil_actualizado = patch_response.json()
            print(f"✅ Perfil actualizado exitosamente")
            print(f"\n📊 Perfil actualizado:")
            print(f"   Nombre: {perfil_actualizado.get('first_name', 'N/A')}")
            print(f"   Apellido: {perfil_actualizado.get('last_name', 'N/A')}")
            print(f"   Teléfono: {perfil_actualizado.get('telefono', 'N/A')}")
            print(f"   Departamento: {perfil_actualizado.get('departamento', 'N/A')}")
        else:
            print(f"❌ Error al actualizar perfil")
            print(f"   Status: {patch_response.status_code}")
            print(f"   Respuesta: {patch_response.text}")
            try:
                error_data = patch_response.json()
                print(f"   JSON Error: {json.dumps(error_data, indent=2, ensure_ascii=False)}")
            except:
                pass
    else:
        print(f"❌ Error en login")
        print(f"   Status: {login_response.status_code}")
        print(f"   Respuesta: {login_response.text}")

except Exception as e:
    print(f"❌ Error: {str(e)}")
    import traceback
    traceback.print_exc()
