# Use the official .NET 10 SDK image to build the app
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy csproj and restore dependencies
COPY ["JambCbtApi.csproj", "./"]
RUN dotnet restore "JambCbtApi.csproj"

# Copy everything else and build
COPY . .
RUN dotnet build "JambCbtApi.csproj" -c Release -o /app/build

# Publish the app
FROM build AS publish
RUN dotnet publish "JambCbtApi.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Use the official .NET 10 runtime image
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "JambCbtApi.dll"]