import base64
import os
from pathlib import Path
from typing import Optional

import httpx
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, status

from ..auth import require_auth
from ..models import User
from ..schemas import AppSchema

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

router = APIRouter(prefix="/api/payments", tags=["Payments"])

PAYMONGO_SECRET_KEY = os.getenv("PAYMONGO_SECRET_KEY")
APP_BASE_URL = os.getenv("APP_BASE_URL", "http://localhost:3000")
PAYMONGO_API_URL = "https://api.paymongo.com/v1"
PAYMONGO_AUTH = base64.b64encode(f"{PAYMONGO_SECRET_KEY}:".encode()).decode() if PAYMONGO_SECRET_KEY else ""
SUPPORTED_PAYMENT_METHODS = {"gcash", "paymaya", "card"}


class BillingInfo(AppSchema):
    name: str
    email: str


class CheckoutRequest(AppSchema):
    amount: float
    currency: str = "PHP"
    payment_method_type: str = "gcash"
    billing: BillingInfo


class CheckoutResponse(AppSchema):
    message: str
    checkout_url: Optional[str] = None
    reference_number: Optional[str] = None
    checkout_session_id: Optional[str] = None


@router.post("/checkout", response_model=CheckoutResponse, status_code=status.HTTP_201_CREATED)
async def create_checkout(
    payload: CheckoutRequest,
    current_user: User = Depends(require_auth),
):
    if not PAYMONGO_SECRET_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Payment service is not configured.",
        )

    if payload.amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Amount must be greater than zero.",
        )

    payment_method_type = payload.payment_method_type.lower()
    if payment_method_type not in SUPPORTED_PAYMENT_METHODS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported payment method.",
        )

    amount_cents = int(round(payload.amount * 100))

    async with httpx.AsyncClient() as client:
        checkout_response = await client.post(
            f"{PAYMONGO_API_URL}/checkout_sessions",
            json={
                "data": {
                    "attributes": {
                        "billing": {
                            "name": payload.billing.name,
                            "email": payload.billing.email,
                        },
                        "cancel_url": f"{APP_BASE_URL}/payment-cancelled",
                        "description": "Eco Tracking System contribution fee",
                        "line_items": [
                            {
                                "amount": amount_cents,
                                "currency": payload.currency.upper(),
                                "description": "Waste collection service contribution",
                                "name": "Eco Tracking Contribution",
                                "quantity": 1,
                            }
                        ],
                        "payment_method_types": [payment_method_type],
                        "send_email_receipt": True,
                        "show_description": True,
                        "show_line_items": True,
                        "success_url": f"{APP_BASE_URL}/payment-success",
                    }
                }
            },
            headers={
                "Authorization": f"Basic {PAYMONGO_AUTH}",
                "Accept": "application/json",
                "Content-Type": "application/json",
            },
            timeout=30,
        )

        if checkout_response.status_code not in (200, 201):
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="PayMongo checkout creation failed.",
            )

        checkout_data = checkout_response.json()
        checkout = checkout_data["data"]
        checkout_id = checkout["id"]
        checkout_url = checkout["attributes"].get("checkout_url")

    if not checkout_url:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="PayMongo did not return a checkout URL.",
        )

    return CheckoutResponse(
        message="Checkout created successfully.",
        checkout_url=checkout_url,
        checkout_session_id=checkout_id,
        reference_number=f"PAY-{checkout_id[-12:].upper()}",
    )
