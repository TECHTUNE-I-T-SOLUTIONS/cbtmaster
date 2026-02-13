# Use the official .NET SDK image for building
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy csproj and restore dependencies
COPY JambCbt.Api.csproj .
RUN dotnet restore JambCbt.Api.csproj

# Copy everything else and build
COPY . .
RUN dotnet build JambCbt.Api.csproj -c Release -o /app/build

# Publish the application
RUN dotnet publish JambCbt.Api.csproj -c Release -o /app/publish

# Use the official ASP.NET Core runtime image
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app

# Copy published files from build stage
COPY --from=build /app/publish .

# Expose port 8080
EXPOSE 8080

# Set the entrypoint
ENTRYPOINT ["dotnet", "JambCbt.Api.dll"]