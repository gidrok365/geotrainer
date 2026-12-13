"""API usage metering. Every external request is counted; costs are 0 for the free sources used."""
from __future__ import annotations

from sqlalchemy.orm import Session

from ..models import ApiUsage

# USD per call. All integrated sources are free; numbers exist so a paid provider can be added
# with an explicit price and the budget guard below.
PRICES = {"mapillary": 0.0, "panoramax": 0.0, "kartaview": 0.0, "wikimedia": 0.0}


class BudgetExceeded(RuntimeError):
    pass


class UsageMeter:
    def __init__(self, session_factory, allow_paid: bool = False, budget_usd: float = 0.0):
        self.session_factory = session_factory
        self.allow_paid = allow_paid
        self.budget = budget_usd
        self.buffer: list[ApiUsage] = []
        self.spent = 0.0

    def __call__(self, provider: str, endpoint: str, ok: bool) -> None:
        price = PRICES.get(provider)
        if price is None:
            raise BudgetExceeded(f"provider {provider!r} has no registered price - refusing to call it")
        if price > 0 and not self.allow_paid:
            raise BudgetExceeded(f"{provider} is a paid service and GEOLINGO_ALLOW_PAID_SERVICES is false")
        if price > 0 and self.spent + price > self.budget:
            raise BudgetExceeded(f"monthly budget {self.budget} USD would be exceeded")
        self.spent += price
        self.buffer.append(ApiUsage(provider=provider, endpoint=endpoint, cost_usd=price, ok=ok))
        if len(self.buffer) >= 50:
            self.flush()

    def flush(self) -> None:
        if not self.buffer:
            return
        s: Session = self.session_factory()
        try:
            s.add_all(self.buffer)
            s.commit()
        finally:
            s.close()
        self.buffer = []
