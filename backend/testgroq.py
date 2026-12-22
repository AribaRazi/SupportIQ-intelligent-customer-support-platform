from app.services.llmservice import generate_response

ticket = """
I was charged twice for my recent purchase.
I want a refund immediately.
"""

try:
    answer = generate_response(ticket)

    print("\nSupportIQ AI Generated Response:")
    print(answer)

except Exception as e:
    print("Error:", e)
