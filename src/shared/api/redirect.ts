function redirectTo(destination: string): Response {
  return Response.redirect(destination, 302);
}

export default redirectTo;
