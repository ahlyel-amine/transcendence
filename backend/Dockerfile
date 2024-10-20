FROM python:3.12

COPY ./requirements.txt /requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

WORKDIR /opt

COPY . .
EXPOSE 8000

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENTRYPOINT [ "/entrypoint.sh" ]
