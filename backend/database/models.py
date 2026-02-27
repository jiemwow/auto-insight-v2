from sqlalchemy import create_engine, Column, BigInteger, String, Integer, DECIMAL, Date, DateTime, Boolean, Text, JSON, ForeignKey, Index
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    email = Column(String(255), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    phone = Column(String(20))
    name = Column(String(100))
    avatar_url = Column(String(500))
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    last_login_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    projects = relationship("Project", back_populates="user", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="user", cascade="all, delete-orphan")
    
    __table_args__ = (
        Index('idx_users_email', 'email'),
    )

class Project(Base):
    __tablename__ = "projects"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id = Column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(200), nullable=False)
    description = Column(Text)
    config = Column(JSON, default=dict)
    is_public = Column(Boolean, default=False)
    share_token = Column(String(64))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="projects")
    
    __table_args__ = (
        Index('idx_projects_user_id', 'user_id'),
        Index('idx_projects_share_token', 'share_token'),
    )

class SalesData(Base):
    __tablename__ = "sales_data"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    data_date = Column(Date, nullable=False)
    year = Column(Integer, nullable=False)
    month = Column(Integer, nullable=False)
    manufacturer = Column(String(100), nullable=False)
    brand = Column(String(100), nullable=False)
    model = Column(String(200), nullable=False)
    trim = Column(String(200))
    body_type = Column(String(50))
    fuel_type = Column(String(50))
    price_min = Column(DECIMAL(10, 2))
    price_max = Column(DECIMAL(10, 2))
    price_avg = Column(DECIMAL(10, 2))
    sales_volume = Column(Integer, default=0)
    insurance_volume = Column(Integer, default=0)
    yoy_growth = Column(DECIMAL(5, 2))
    mom_growth = Column(DECIMAL(5, 2))
    region = Column(String(50), default='全国')
    source = Column(String(50), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    __table_args__ = (
        Index('idx_sales_date_brand', 'data_date', 'brand'),
        Index('idx_sales_date_model', 'data_date', 'model'),
        Index('idx_sales_manufacturer', 'manufacturer'),
        Index('idx_sales_body_type', 'body_type'),
        Index('idx_sales_fuel_type', 'fuel_type'),
        Index('idx_sales_price', 'price_min', 'price_max'),
        Index('idx_sales_source', 'source'),
    )

class DataSource(Base):
    __tablename__ = "data_sources"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    type = Column(String(50), nullable=False)  # 'crawler', 'upload', 'api'
    config = Column(JSON, default=dict)
    status = Column(String(20), default='active')
    last_sync_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    crawl_logs = relationship("CrawlLog", back_populates="source")

class CrawlLog(Base):
    __tablename__ = "crawl_logs"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    source_id = Column(BigInteger, ForeignKey("data_sources.id"))
    job_type = Column(String(50), nullable=False)
    status = Column(String(20), nullable=False)
    started_at = Column(DateTime, nullable=False)
    completed_at = Column(DateTime)
    records_count = Column(Integer, default=0)
    error_message = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    source = relationship("DataSource", back_populates="crawl_logs")
    
    __table_args__ = (
        Index('idx_crawl_logs_source', 'source_id'),
        Index('idx_crawl_logs_status', 'status'),
        Index('idx_crawl_logs_created', 'created_at'),
    )

class Alert(Base):
    __tablename__ = "alerts"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id = Column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(200), nullable=False)
    condition = Column(JSON, nullable=False)
    notification_type = Column(String(50), default='email')
    is_active = Column(Boolean, default=True)
    last_triggered_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="alerts")
    
    __table_args__ = (
        Index('idx_alerts_user_id', 'user_id'),
        Index('idx_alerts_active', 'is_active'),
    )
