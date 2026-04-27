import bcrypt
import psycopg2

# Database connection
conn = psycopg2.connect(
    dbname="cortex",
    user="postgres",
    password="postgres",
    host="localhost",
    port="5432"
)

# Hash password
password = "admin123"
hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

# Update user
cursor = conn.cursor()
cursor.execute(
    "UPDATE users SET hashed_password = %s, is_active = TRUE, is_superuser = TRUE WHERE email = %s",
    (hashed, "admin@cortex.com")
)
conn.commit()

print("Password updated successfully!")
print("Email: admin@cortex.com")
print("Password: admin123")

cursor.close()
conn.close()
