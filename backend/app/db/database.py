import os
import re
from urllib.parse import quote_plus, unquote
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

load_dotenv()

# Format: postgresql://<username>:<password>@<host>:<port>/<database_name>
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL environment variable is missing")

# Normalize postgres:// to postgresql:// (required by SQLAlchemy 1.4+ / 2.0+)
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

# Handle cases where password contains unencoded special characters like '@'
# e.g., postgresql://user:V@bhai@1209@host:5432/db -> postgresql://user:V%40bhai%401209@host:5432/db
match = re.match(
    r"^(?P<prefix>[a-zA-Z0-9+]+://)(?P<user>[^:]+):(?P<password>.*)@(?P<host>[^@/]+)(?P<rest>/.*)?$",
    DATABASE_URL,
)
if match:
    encoded_pw = quote_plus(unquote(match.group("password")))
    rest = match.group("rest") or ""
    DATABASE_URL = f"{match.group('prefix')}{match.group('user')}:{encoded_pw}@{match.group('host')}{rest}"

connect_args = {}
if "supabase" in (DATABASE_URL or "") or "render" in (DATABASE_URL or ""):
    connect_args["sslmode"] = "require"

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    connect_args=connect_args
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


# Dependency to inject a DB session into FastAPI routes
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
