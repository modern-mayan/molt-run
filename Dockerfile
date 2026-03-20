# Use Nginx to serve the static files
FROM nginx:stable-alpine

# Use the PORT environment variable provided by Cloud Run
# Nginx by default listens on 80. We need to swap this for Cloud Run.
COPY . /usr/share/nginx/html

# Create a minimal shell script to replace the port in nginx config and start it
RUN printf 'server {\n\
    listen 8080;\n\
    location / {\n\
        root /usr/share/nginx/html;\n\
        index index.html;\n\
    }\n\
}\n' > /etc/nginx/conf.d/default.conf

# Cloud Run uses port 8080 by default
EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
