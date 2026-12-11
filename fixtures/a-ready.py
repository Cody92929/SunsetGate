# Controlled SDK A fixture: migrated release
def send_message(client, text):
    response = client.post("/v2/messages", json={"text": text})
    response.raise_for_status()
    return response.json()["id"]
