"""
Data service for fetching weather data from MongoDB
"""
from motor.motor_asyncio import AsyncIOMotorClient
from typing import List, Dict, Optional
import structlog
from datetime import datetime, timedelta

from app.config import settings

logger = structlog.get_logger()


class DataService:
    """Service for data operations"""

    def __init__(self):
        self.client: Optional[AsyncIOMotorClient] = None
        self.db = None
        self.collection = None

    async def connect(self):
        """Connect to MongoDB"""
        try:
            self.client = AsyncIOMotorClient(settings.mongodb_uri)
            self.db = self.client[settings.mongodb_database]
            self.collection = self.db[settings.mongodb_collection]
            logger.info("Connected to MongoDB", database=settings.mongodb_database)
        except Exception as e:
            logger.error("Failed to connect to MongoDB", error=str(e))
            raise

    async def test_connection(self) -> bool:
        """Test MongoDB connection"""
        try:
            if self.client is None:
                await self.connect()
            await self.client.admin.command("ping")
            return True
        except Exception as e:
            logger.error("MongoDB connection test failed", error=str(e))
            return False

    async def get_recent_data(self, limit: int = 100) -> List[Dict]:
        """Get recent weather data"""
        try:
            if self.collection is None:
                await self.connect()

            cursor = (
                self.collection.find()
                .sort("timestamp", -1)
                .limit(limit)
            )
            data = []
            async for doc in cursor:
                # Convert ObjectId to string
                doc["_id"] = str(doc["_id"])
                # Convert datetime to ISO string
                if isinstance(doc.get("timestamp"), datetime):
                    doc["timestamp"] = doc["timestamp"].isoformat()
                if isinstance(doc.get("collected_at"), datetime):
                    doc["collected_at"] = doc["collected_at"].isoformat()
                data.append(doc)

            logger.info("Fetched recent data", count=len(data))
            return data
        except Exception as e:
            logger.error("Failed to fetch recent data", error=str(e))
            raise

    async def get_data_by_date_range(
        self, start_date: datetime, end_date: datetime
    ) -> List[Dict]:
        """Get data within a date range"""
        try:
            if self.collection is None:
                await self.connect()

            cursor = (
                self.collection.find(
                    {
                        "timestamp": {
                            "$gte": start_date,
                            "$lte": end_date,
                        }
                    }
                )
                .sort("timestamp", 1)
            )
            data = []
            async for doc in cursor:
                doc["_id"] = str(doc["_id"])
                if isinstance(doc.get("timestamp"), datetime):
                    doc["timestamp"] = doc["timestamp"].isoformat()
                if isinstance(doc.get("collected_at"), datetime):
                    doc["collected_at"] = doc["collected_at"].isoformat()
                data.append(doc)

            logger.info(
                "Fetched data by date range",
                count=len(data),
                start=start_date.isoformat(),
                end=end_date.isoformat(),
            )
            return data
        except Exception as e:
            logger.error("Failed to fetch data by date range", error=str(e))
            raise

    async def get_latest(self) -> Optional[Dict]:
        """Get latest weather data point"""
        try:
            if self.collection is None:
                await self.connect()

            doc = await self.collection.find_one(sort=[("timestamp", -1)])
            if doc:
                doc["_id"] = str(doc["_id"])
                if isinstance(doc.get("timestamp"), datetime):
                    doc["timestamp"] = doc["timestamp"].isoformat()
                if isinstance(doc.get("collected_at"), datetime):
                    doc["collected_at"] = doc["collected_at"].isoformat()
                logger.info("Fetched latest data")
                return doc
            return None
        except Exception as e:
            logger.error("Failed to fetch latest data", error=str(e))
            raise

    async def get_statistics(self) -> Dict:
        """Get basic statistics"""
        try:
            if self.collection is None:
                await self.connect()

            pipeline = [
                {
                    "$group": {
                        "_id": None,
                        "count": {"$sum": 1},
                        "avg_temp": {"$avg": "$temperature_2m"},
                        "avg_humidity": {"$avg": "$relative_humidity_2m"},
                        "avg_wind": {"$avg": "$wind_speed_10m"},
                        "avg_precipitation": {"$avg": "$precipitation"},
                        "max_temp": {"$max": "$temperature_2m"},
                        "min_temp": {"$min": "$temperature_2m"},
                    }
                }
            ]

            result = await self.collection.aggregate(pipeline).to_list(length=1)
            if result:
                stats = result[0]
                stats.pop("_id", None)
                logger.info("Fetched statistics")
                return stats
            return {}
        except Exception as e:
            logger.error("Failed to fetch statistics", error=str(e))
            raise

    async def close(self):
        """Close MongoDB connection"""
        if self.client:
            self.client.close()
            logger.info("MongoDB connection closed")

