
def authenticate(method, verification_passed):

    if not isinstance(method, str):
        return "Invalid authentication method."

    method = method.strip().lower()

    if method not in ["face", "fingerprint"]:
        return "Invalid authentication method."

    if verification_passed:
        return "Access granted."

    return "Access denied."
