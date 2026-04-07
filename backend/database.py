import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

class Database:
    client: AsyncIOMotorClient = None
    db = None

db_instance = Database()

async def connect_to_mongo():
    mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    db_name = os.getenv("DB_NAME", "interview_generator")
    print(f"Connecting to MongoDB: {mongo_uri}")
    db_instance.client = AsyncIOMotorClient(mongo_uri)
    db_instance.db = db_instance.client[db_name]
    print(f"Connected to database: {db_name}")

async def close_mongo_connection():
    if db_instance.client:
        db_instance.client.close()

def get_database():
    return db_instance.db