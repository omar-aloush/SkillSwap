# Builds the SkillSwap Razor Pages app (ASP.NET Core 8) into a small runtime image.
# Used by docker-compose.yml in the repository root.

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
# restore first so the package layer is cached between builds
COPY global.json SkillSwap.sln ./
COPY src/SkillSwap.Domain/SkillSwap.Domain.csproj src/SkillSwap.Domain/
COPY src/SkillSwap.Data/SkillSwap.Data.csproj src/SkillSwap.Data/
COPY src/SkillSwap.Services/SkillSwap.Services.csproj src/SkillSwap.Services/
COPY src/SkillSwap.Web/SkillSwap.Web.csproj src/SkillSwap.Web/
RUN dotnet restore src/SkillSwap.Web/SkillSwap.Web.csproj
COPY src/ src/
RUN dotnet publish src/SkillSwap.Web/SkillSwap.Web.csproj -c Release -o /app --no-restore \
 && chmod -R a+rX /app   # files must be readable by the non-root "app" user

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app .
ENV ASPNETCORE_URLS=http://+:8080 \
    ASPNETCORE_ENVIRONMENT=Production
EXPOSE 8080
USER app
ENTRYPOINT ["dotnet", "SkillSwap.Web.dll"]
