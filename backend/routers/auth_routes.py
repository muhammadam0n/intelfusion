"""Registration, login, and profile endpoints."""

from __future__ import annotations

from typing import Annotated, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field, model_validator

import users_db
from auth_core import create_access_token, hash_password, verify_password
from deps import get_current_user, get_current_user_id

router = APIRouter(tags=["auth"])


class RegisterBody(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    confirm_password: str = Field(..., min_length=6, max_length=128)

    @model_validator(mode="after")
    def passwords_match(self) -> RegisterBody:
        if self.password != self.confirm_password:
            raise ValueError("Passwords do not match")
        return self


class LoginBody(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserPublic(BaseModel):
    id: int
    name: str
    email: str
    created_at: str


class ProfileUpdateBody(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=120)
    email: Optional[EmailStr] = None


class ChangePasswordBody(BaseModel):
    current_password: str = Field(..., min_length=1, max_length=128)
    new_password: str = Field(..., min_length=6, max_length=128)
    confirm_new_password: str = Field(..., min_length=6, max_length=128)

    @model_validator(mode="after")
    def new_passwords_match(self) -> ChangePasswordBody:
        if self.new_password != self.confirm_new_password:
            raise ValueError("New passwords do not match")
        return self


@router.post("/api/register", response_model=UserPublic)
async def register(body: RegisterBody) -> UserPublic:
    try:
        uid = await users_db.create_user(body.name, body.email, hash_password(body.password))
    except ValueError as e:
        if str(e) == "email_taken":
            raise HTTPException(status_code=400, detail="An account with this email already exists")
        raise
    user = await users_db.get_user_by_id(uid)
    assert user
    return UserPublic(
        id=user["id"],
        name=user["name"],
        email=user["email"],
        created_at=user["created_at"],
    )


@router.post("/api/login", response_model=TokenResponse)
async def login(body: LoginBody) -> TokenResponse:
    user = await users_db.get_user_by_email(body.email)
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    token = create_access_token(str(user["id"]))
    return TokenResponse(access_token=token)


@router.get("/api/profile", response_model=UserPublic)
async def get_profile(user: Annotated[dict, Depends(get_current_user)]) -> UserPublic:
    return UserPublic(
        id=user["id"],
        name=user["name"],
        email=user["email"],
        created_at=user["created_at"],
    )


@router.put("/api/profile/update", response_model=UserPublic)
async def update_profile(
    body: ProfileUpdateBody,
    user: Annotated[dict, Depends(get_current_user)],
) -> UserPublic:
    if body.name is None and body.email is None:
        raise HTTPException(status_code=400, detail="Provide name and/or email to update")
    try:
        await users_db.update_user_profile(user["id"], name=body.name, email=body.email)
    except ValueError as e:
        if str(e) == "email_taken":
            raise HTTPException(status_code=400, detail="Email already in use")
        raise
    updated = await users_db.get_user_by_id(user["id"])
    assert updated
    return UserPublic(
        id=updated["id"],
        name=updated["name"],
        email=updated["email"],
        created_at=updated["created_at"],
    )


@router.put("/api/profile/change-password")
async def change_password(
    body: ChangePasswordBody,
    user_id: Annotated[int, Depends(get_current_user_id)],
) -> dict[str, str]:
    user = await users_db.get_user_by_id(user_id)
    assert user
    if not verify_password(body.current_password, user["password_hash"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    await users_db.update_user_password(user_id, hash_password(body.new_password))
    return {"status": "ok", "message": "Password updated"}
