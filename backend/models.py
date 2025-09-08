from sqlalchemy import Column, String, Integer, Date, Text, ForeignKey, UniqueConstraint, DateTime
from sqlalchemy.orm import relationship, Mapped, mapped_column
from datetime import datetime
from database import Base

class Person(Base):
    __tablename__ = "persons"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    first_name: Mapped[str] = mapped_column(String(100), nullable=False)
    last_name: Mapped[str] = mapped_column(String(100), nullable=True)
    gender: Mapped[str] = mapped_column(String(20), nullable=True)
    birth_date: Mapped[Date | None] = mapped_column(Date, nullable=True)
    death_date: Mapped[Date | None] = mapped_column(Date, nullable=True)
    bio: Mapped[str | None] = mapped_column(Text, nullable=True)
    photo_url: Mapped[str | None] = mapped_column(String(300), nullable=True)

    # layout/display parent (one parent used for tree layout)
    primary_parent_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("persons.id", ondelete="CASCADE"), nullable=True)

    # Backrefs
    children: Mapped[list["Person"]] = relationship("Person", backref="primary_parent", remote_side=[id])
    marriages_as_partner1: Mapped[list["Marriage"]] = relationship("Marriage", back_populates="partner1", foreign_keys="Marriage.partner1_id")
    marriages_as_partner2: Mapped[list["Marriage"]] = relationship("Marriage", back_populates="partner2", foreign_keys="Marriage.partner2_id")

    @property
    def spouses(self):
        spouses = []
        for m in self.marriages_as_partner1:
            spouses.append({
            "id": m.partner2.id,
            "first_name": m.partner2.first_name,
            "last_name": m.partner2.last_name,
            "start_date": m.start_date
        })
        for m in self.marriages_as_partner2:
            spouses.append({
            "id": m.partner1.id,
            "first_name": m.partner1.first_name,
            "last_name": m.partner1.last_name,
            "start_date": m.start_date
        })
        return spouses
    
class Marriage(Base):
    __tablename__ = "marriages"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    partner1_id: Mapped[int] = mapped_column(Integer, ForeignKey("persons.id", ondelete="CASCADE"), nullable=False)
    partner2_id: Mapped[int] = mapped_column(Integer, ForeignKey("persons.id", ondelete="CASCADE"), nullable=False)
    start_date: Mapped[Date | None] = mapped_column(Date, nullable=True)
    end_date: Mapped[Date | None] = mapped_column(Date, nullable=True)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    __table_args__ = (UniqueConstraint("partner1_id", "partner2_id", name="uq_marriage_pair"),)

    partner1: Mapped[Person] = relationship("Person", foreign_keys=[partner1_id], back_populates="marriages_as_partner1")
    partner2: Mapped[Person] = relationship("Person", foreign_keys=[partner2_id], back_populates="marriages_as_partner2")

class MarriageChild(Base):
    __tablename__ = "marriage_children"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    marriage_id: Mapped[int] = mapped_column(Integer, ForeignKey("marriages.id"), nullable=False)
    child_id: Mapped[int] = mapped_column(Integer, ForeignKey("persons.id"), nullable=False)

    # No hard relationship needed; lightweight link